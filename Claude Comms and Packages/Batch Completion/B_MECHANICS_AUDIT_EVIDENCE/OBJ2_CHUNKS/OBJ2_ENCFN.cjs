// B-MECHANICS-AUDIT OBJ-2: enclosing function of each class-A accessor site, at the pin.
// Usage: node OBJ2_ENCFN.cjs <pin checkout> OBJ2_SITES.tsv > OBJ2_ENCFN_PIN.tsv (header added by hand)
// Input rows: id, lead verdict, file (server/...), line, accessor name (parsed from OBJ2_RERUN_PIN.md Part 1).
// Position used: the accessor name's first occurrence on the cited line (else the line's first non-blank).
// Output: the innermost function-like node containing that position, as name@start-line; <top> if none.
// Cannot see: a site whose accessor call is not on the cited line falls back to the first non-blank character.
// TypeScript is resolved from TS_PATH if set, else from the pin checkout, else from the current folder
// (any clone of the repo with node_modules installed; Langston r6 record correction 2).
const fs=require('fs');const path=require('path');
const [pin,tsv]=process.argv.slice(2);
const ts=require(process.env.TS_PATH||require.resolve('typescript',{paths:[pin,process.cwd()]}));const out=[];const cache={};
for(const line of fs.readFileSync(tsv,'utf8').trim().split(/\r?\n/)){const [id,v,file,ln,acc]=line.split('\t');
 let sf=cache[file];if(!sf){const t=fs.readFileSync(path.join(pin,file),'utf8');sf=cache[file]=ts.createSourceFile(file,t,ts.ScriptTarget.Latest,true);}
 const text=(sf.text.split('\n')[+ln-1]||'').replace(/\r$/,'');let col=text.indexOf(acc);let how='accessor';if(col<0){col=text.search(/\S/);how='first-nonblank';if(col<0)col=0;}
 const pos=sf.getPositionOfLineAndCharacter(+ln-1,col);let best=null;
 (function walk(n){if(n.getStart(sf)<=pos&&pos<n.getEnd()){if(ts.isFunctionLike(n)){let nm=n.name?n.name.getText(sf):'';if(!nm&&n.parent){const p=n.parent;if(p.name)nm=p.name.getText(sf);}best=(nm||'<anon>')+'@'+(sf.getLineAndCharacterOfPosition(n.getStart(sf)).line+1);}ts.forEachChild(n,walk);}})(sf);
 out.push([id,v,acc,file,ln,best||'<top>',how].join('\t'));}
console.log(out.join('\n'));
