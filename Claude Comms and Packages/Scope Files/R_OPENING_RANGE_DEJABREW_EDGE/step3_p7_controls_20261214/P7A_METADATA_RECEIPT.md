# P7a staging metadata receipt — Dec 17, 2026

Row 19c, Step 3. This receipt identifies candidate quote sources for the frozen discovery windows. Decision-window market rows, executable depth and extraction coverage remain to be measured.

## Execution

Coltrane approved the metadata-only method at 14:56:09 UTC at `09310226626f03b55262b4827421a7a7110d591d` on request `1583134941359898888`. All four jobs passed at the exact ref in CI `50080846890`. PM reserved Dec 17 15:25–15:30 UTC on request `1583136689805852703`, and OLD cleared it at 15:20:51 UTC in `1583141939023192197`. The two due Token Watch readbacks were complete. P10 remained on hold, with next timers 16:00:06 and 16:12 UTC. The protected-window check found no conflicting read or action in the slot.

Preflight at 15:25:16 UTC found no deploy lock, reader lock or reader intent. The installed `dt-sql` and `dt-sql-login` hashes matched the reviewed repository versions. The main pool minute at 15:25:03 UTC recorded 2,208 checkouts, two idle connections and zero waiting, acquisition timeouts and waits over one second. Root filesystem space available was 39,362,441,216 bytes. The serving build was `bf656884c9523498dafe1428f7a2ea5bf43d88ba`, PID 1798845, with restart 730 confirmed by OLD.

One SSH invocation of the installed deploy-account `dt-sql --csv` ran from 15:25:21.120 to 15:25:22.704 UTC with exit 0. The SQL was the exact 3,529 LF bytes in [P7_NOTES.md](P7_NOTES.md), SHA-256 `20ce7d882817736b31e7c8682f5a596a89bb80aa98a4694d8d6920e14a1ea861`. Both result headers, all four catalog roots and the commit marker parsed. The captured [metadata response](p7a_metadata_20261217.txt) is 114,795 bytes, SHA-256 `4ec6ae2271c495acce003c120b887e1827a3b18dc1b6e3e6a40a59ffea69f88f`. It contains no storage locator or provider ID. Postflight at 15:25:39 UTC showed the same serving build and PID, no locks and the same next maintenance appointments.

## Candidate sources

The archive result has 391 unique table/label rows, all active warm. All 155 populated exact proofs have matching identity, checksum and counts. One of those objects and one of the 236 unverified objects report zero rows. The catalog result has 154 direct, attached ordinary leaves with finite UTC ranges across the four expected roots. Apply the registered capture bounds and evidence rules from P7_NOTES §7 to the 2,333 discovery keys from `p7a_discovery_keys.py`. Use archive maximum timestamps inclusively and physical partition upper bounds exclusively. Exclude manifest-zero objects from candidate quote sources. Dec 4 and Dec 7–11 remain outside this acquisition.

| Product group | Frozen windows | Hot | Count-matched archive | Unverified archive | Unresolved | Candidate warm labels | Compressed bytes |
|---|---:|---:|---:|---:|---:|---:|---:|
| Crypto perp | 108 | 22 | 86 | 0 | 0 | 43 | 3,467,995,728 |
| Crypto spot | 298 | 44 | 86 | 168 | 0 | 26 | 2,863,333,272 |
| xStock perp | 906 | 132 | 258 | 504 | 12 | 45 | 634,446,766 |
| xStock spot | 1,021 | 85 | 301 | 635 | 0 | 138 | 37,312,204,652 |
| Total | 2,333 | 283 | 731 | 1,307 | 12 | 252 | 44,277,980,418 |

Each proposed route covers its full requested interval. The requested keys have no hot/archive overlap, multiple eligible archive hits or partial route. The 12 unresolved keys are the six xStock perpetual products on Apr 29 and Apr 30. The April legacy partition starts at Apr 30 22:39:56.748 UTC, after the 13:28–16:35 UTC window that day. A monthly crypto-spot May label is a control for joining by time bounds regardless of label shape. The Sep 17 crypto-perp warm label is a positive control for identity, checksum and four equal counts (1,470,047). These checks establish only metadata feasibility. A proposed source could return an empty, thin, or interrupted market series, or fail access or integrity checks.

The 252 distinct warm labels total 44,277,980,418 compressed bytes, counted once each. Of these, 110 count-matched labels total 13,003,777,334 bytes and 142 unverified labels total 31,274,203,084 bytes. A bulk restore exceeds the 39,362,441,216 usable staging filesystem bytes measured at preflight, before any retained output. The largest proposed single object is 570,967,448 compressed bytes. Carry the proven P6 one-object-at-a-time approach into the extraction design, with separate review for exact hot predicates, current attachment and each archive object's integrity, mount headroom including filter output, and a mechanism to stop and resume without fetching finished objects twice. The metadata slot authorized neither acquisition nor P7b pricing.

REVIEWER: exact metadata response + 2,333-key route census claim · What other states fit the evidence? · Independent offline parser reproduced all four route counts and both byte totals. A matching object count establishes no exact symbol/time rows or readability · re-derived y.

## Separate monthly bar catalog receipt — Dec 17, 2026

Coltrane passed the offline monthly-bar method at 22:40:42 UTC on `26c442a5a50c4875d078f60eb0870c4844a2eef3`, request `1583252010629865585`. Exact CI `50166534727` passed all four jobs. PM reserved 23:20–23:25 UTC in response to `1583252868217966733`. OLD `1583253631870963855`, NEW `1583254607960866920` and ANALYST `1583254745919918352` confirmed no conflict for the one proposed transaction. The register remained at `d456389e96ece7d427436fa457ace18ea8e95f10` on shared `6de53ac23827e750ed94c57915b9a957e2f54005`. Both P10 returns were recorded before the slot in `1583258449394008296` and `1583260623066628218`. P10 remained on hold, with next scheduled checks at Dec 18 00:01:41 and 00:12 UTC or verified safe lock release.

Preflight at 23:19:42.644214 UTC found no deploy lock, reader lock, reader intent or active scheduled storage job blocking this read. Both installed reader program hashes matched the reviewed repository versions. The main pool minute at 23:19:05 UTC recorded 2,139 checkouts, four idle connections and zero waiting, acquisition timeouts and waits over one second. Root filesystem space available was 38,776,909,824 bytes. The serving build was `bf656884c9523498dafe1428f7a2ea5bf43d88ba`, PID 1798845.

The installed deploy-account reader ran the 5,044 LF bytes in [the reviewed SQL](crypto_spot_monthly_bar_metadata.txt) once, from 23:20:09.722849 to 23:20:10.308705 UTC. SHA-256 `060a804bb553baef09597e49007997fcdc4200b920568e3b749a29c4b2d9ee5b`. Exit 0 and COMMIT were present within the slot. Both role fields read `dt_reader`. The two expected monthly leaves were attached to parent OID 52931, both catalog permission tests were true, and each leaf had the two expected attached indexes.

| UTC month | Leaf OID | Symbol/time index OID | Unique key index OID |
|---|---:|---:|---:|
| November 2026 | 53331 | 53340 | 56328 |
| December 2026 | 53343 | 53352 | 56330 |

Postflight at 23:21:15.623244 UTC showed the same serving build and PID and no deploy or reader lock. The 23:21:05 UTC main pool minute covered the read and recorded 2,198 checkouts, five idle connections and zero waiting, acquisition timeouts and waits over one second. Both P10 timers remained armed. OLD and PM receipt `1583262899089178676`.

This receipt establishes catalog shape, the role's catalog permissions and the expected index witnesses at the observed snapshot. Actual bar visibility, opening volume and market-row coverage remain unmeasured. Quote planning, bar or quote acquisition and archive retrieval retain their own gates.

The exact terminal output is 1,874 LF bytes, SHA-256 `73369fea7fc6a96ea3afeab68520ae2f28b96d6fb90ad0f5a8d04304468c2385`.

```csv
BEGIN
SET
SET
SET
name,bounds,parent_oid,leaf_oid,login_role,executing_role,readable_fields_match,matching_indexes
crypto_spot_ohlc_1m_2026_11,FOR VALUES FROM ('2026-11-01 00:00:00+00') TO ('2026-12-01 00:00:00+00'),52931,53331,dt_reader,dt_reader,t,"[{""definition"": ""CREATE INDEX crypto_spot_ohlc_1m_2026_11_symbol_interval_begin_idx ON public.crypto_spot_ohlc_1m_2026_11 USING btree (symbol, interval_begin DESC)"", ""leaf_index"": ""crypto_spot_ohlc_1m_2026_11_symbol_interval_begin_idx"", ""parent_index"": ""crypto_spot_ohlc_1m_sym_time"", ""leaf_index_oid"": ""53340"", ""parent_index_oid"": ""52940""}, {""definition"": ""CREATE UNIQUE INDEX crypto_spot_ohlc_1m_2026_11_symbol_interval_begin_key ON public.crypto_spot_ohlc_1m_2026_11 USING btree (symbol, interval_begin)"", ""leaf_index"": ""crypto_spot_ohlc_1m_2026_11_symbol_interval_begin_key"", ""parent_index"": ""crypto_spot_ohlc_1m_symbol_interval_unique"", ""leaf_index_oid"": ""56328"", ""parent_index_oid"": ""56312""}]"
crypto_spot_ohlc_1m_2026_12,FOR VALUES FROM ('2026-12-01 00:00:00+00') TO ('2027-01-01 00:00:00+00'),52931,53343,dt_reader,dt_reader,t,"[{""definition"": ""CREATE INDEX crypto_spot_ohlc_1m_2026_12_symbol_interval_begin_idx ON public.crypto_spot_ohlc_1m_2026_12 USING btree (symbol, interval_begin DESC)"", ""leaf_index"": ""crypto_spot_ohlc_1m_2026_12_symbol_interval_begin_idx"", ""parent_index"": ""crypto_spot_ohlc_1m_sym_time"", ""leaf_index_oid"": ""53352"", ""parent_index_oid"": ""52940""}, {""definition"": ""CREATE UNIQUE INDEX crypto_spot_ohlc_1m_2026_12_symbol_interval_begin_key ON public.crypto_spot_ohlc_1m_2026_12 USING btree (symbol, interval_begin)"", ""leaf_index"": ""crypto_spot_ohlc_1m_2026_12_symbol_interval_begin_key"", ""parent_index"": ""crypto_spot_ohlc_1m_symbol_interval_unique"", ""leaf_index_oid"": ""56330"", ""parent_index_oid"": ""56312""}]"
COMMIT
```
