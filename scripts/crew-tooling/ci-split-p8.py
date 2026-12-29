"""Reproduce the B-CI-SPLIT-SLOW-TESTS P-8 readout from Git and the Actions jobs API."""

import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
import json
import re
import statistics
import subprocess


API = "repos/{owner}/{repo}/actions"
START = "2026-12-28T11:44:24Z"
RECEIPT_END = "2026-12-29T13:16:00Z"
CUTOVER = "73ad586c27845f78218591ad11613949f59377b6"
EIGHT_WORKERS = "43538c01ed5a5a00fa54157b9961c7b0b9552a48"
P10_MOVE = "b2aa8f9acb4c2d31051b66beee56c916eeada2cc"
P10_JOB = "Mutation tests (Token Watch P10)"


def seven_job_names():
    workflow = subprocess.check_output(
        ["git", "show", f"{P10_MOVE}:.github/workflows/ci.yml"], encoding="utf-8"
    )
    jobs = workflow.split("\njobs:\n", 1)[1]
    names = re.findall(r"^    name: (.+)$", jobs, re.MULTILINE)
    if len(names) != 7 or len(set(names)) != 7 or P10_JOB not in names:
        raise ValueError(f"The pinned cutover workflow does not have seven named jobs: {names}")
    return set(names)


def api(gh, path, *, all_pages=False):
    flags = ["--paginate", "--slurp"] if all_pages else []
    return json.loads(subprocess.check_output([gh, "api", *flags, path], encoding="utf-8"))


def contains(ancestor, sha):
    result = subprocess.run(["git", "merge-base", "--is-ancestor", ancestor, sha], check=False)
    if result.returncode not in (0, 1):
        result.check_returncode()
    return result.returncode == 0


def utc(stamp):
    return datetime.fromisoformat(stamp.replace("Z", "+00:00"))


def read_run(gh, run, seven_jobs):
    run_id, attempt, sha = run["id"], run["run_attempt"], run["head_sha"]
    jobs = api(gh, f"{API}/runs/{run_id}/attempts/{attempt}/jobs?per_page=100")["jobs"]
    eight_workers, moved = contains(EIGHT_WORKERS, sha), contains(P10_MOVE, sha)
    expected = seven_jobs if moved else seven_jobs - {P10_JOB}
    row = dict(id=run_id, attempt=attempt, sha=sha, created_at=run["created_at"])
    if len(jobs) != len(expected) or {job["name"] for job in jobs} != expected or any(
        (job["status"], job["conclusion"]) != ("completed", "success") for job in jobs
    ):
        return dict(row, arm="excluded_job_census", jobs=[
            [job["name"], job["status"], job["conclusion"]] for job in jobs
        ])
    first = min(utc(job["started_at"]) for job in jobs)
    last = max(utc(job["completed_at"]) for job in jobs)
    return dict(
        row,
        arm=f"{len(jobs)}_jobs_{8 if eight_workers else 4}_workers",
        seconds=(last - first).total_seconds(),
        path_holders=[
            [job["name"], (last - utc(job["started_at"])).total_seconds()]
            for job in jobs if utc(job["completed_at"]) == last
        ],
    )


def main():
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("--gh", default="gh")
    args.add_argument("--until", default=RECEIPT_END)
    options = args.parse_args()
    seven_jobs = seven_job_names()
    pages = api(
        options.gh,
        f"{API}/workflows/ci.yml/runs?branch=migration%2Faws-supabase"
        f"&created={START}..{options.until}&per_page=100",
        all_pages=True,
    )
    population = sorted(
        (run for page in pages for run in page["workflow_runs"]),
        key=lambda run: (run["created_at"], run["id"]),
    )
    green = [run for run in population if run["conclusion"] == "success" and contains(CUTOVER, run["head_sha"])]
    with ThreadPoolExecutor(max_workers=4) as pool:
        rows = list(pool.map(lambda run: read_run(options.gh, run, seven_jobs), green))
    arms = {name: [row for row in rows if row["arm"] == name] for name in sorted({row["arm"] for row in rows})}
    first_twenty = arms.get("7_jobs_8_workers", [])[:20]
    path = [row["seconds"] for row in first_twenty]
    stats = None
    if len(path) == 20:
        quantiles = statistics.quantiles(path, n=10, method="inclusive")
        stats = dict(median=statistics.median(path), p10=quantiles[0], p90=quantiles[-1], max=max(path))
    print(json.dumps(dict(population=len(population), green_with_cutover=len(green),
                          arm_counts={k: len(v) for k, v in arms.items()},
                          first_twenty=first_twenty, stats=stats,
                          separate_arms={k: v for k, v in arms.items() if k != "7_jobs_8_workers"}), indent=2))


if __name__ == "__main__":
    main()
