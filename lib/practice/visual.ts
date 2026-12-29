import { parse, type Node, type Pattern } from 'acorn';
import { simple, full } from 'acorn-walk';
import { transform } from 'sucrase';
import { simulate } from './runner';

export type Demo = { code: string; args: unknown[]; mutate?: boolean; entry?: string };
export async function visualize({ code, args, mutate, entry }: Demo) {
  const js = transform(code, { transforms: ['typescript'], disableESTransforms: true }).code;
  const tree = parse(js, { ecmaVersion: 'latest', locations: true });
  const names = new Set<string>();
  function remember(p: Pattern) {
    if (p.type === 'Identifier') names.add(p.name);
  }
  full(tree, (n) => {
    if (n.type === 'VariableDeclarator') remember(n.id);
    if (
      n.type === 'FunctionDeclaration' ||
      n.type === 'ArrowFunctionExpression' ||
      n.type === 'FunctionExpression'
    )
      n.params.forEach(remember);
  });
  const variables =
    '[' +
    [...names]
      .slice(0, 40)
      .map((k) => '[' + JSON.stringify(k) + ',()=>' + k + ']')
      .join(',') +
    ']';
  const patches = new Map<number, string[]>();
  function put(i: number, s: string, prepend = false) {
    const parts = patches.get(i) ?? [];
    if (prepend) parts.unshift(s);
    else parts.push(s);
    patches.set(i, parts);
  }
  function line(n: Node) {
    return n.loc!.start.line;
  }
  function visit(n: Node) {
    return ';__record(' + line(n) + ',' + variables + ');';
  }
  function loop(n: Node) {
    if (n.type !== 'BlockStatement') {
      put(n.start, '{' + visit(n), true);
      put(n.end, '\n}');
    }
  }
  simple(tree, {
    BlockStatement: (n) => {
      for (const stmt of n.body) put(stmt.start, visit(stmt));
    },
    ArrowFunctionExpression: (n) => {
      if (n.body.type === 'BlockStatement') return;
      put(n.body.start, '__value(' + line(n.body) + ',' + variables + ',(', true);
      put(n.body.end, '))');
    },
    ForStatement: (n) => loop(n.body),
    ForOfStatement: (n) => loop(n.body),
    WhileStatement: (n) => loop(n.body),
  });
  let source = js;
  for (const [at, parts] of [...patches].sort((a, b) => b[0] - a[0]))
    source = source.slice(0, at) + parts.join('') + source.slice(at);
  const name = entry ?? js.match(/function\s+(\w+)\s*\(/)?.[1];
  if (!name || !/^\w+$/.test(name)) throw Error('Função ausente');
  const program = `(...__input)=>{
 const __steps=[]
 function __record(line,vars,caption='Estado antes da linha '+line){
 if(__steps.length>=180)return
 const arrays=[],scalars={}
 const text=v=>typeof v==='object'?JSON.stringify(v):String(v)
 const indices=[]
 for(const [key,read] of vars){
 try{
 const val=read()
 if(val===undefined||typeof val==='function')continue
 if(/^(i|j|k|l|r|left|right|head|mid|start|end|m)$/.test(key)&&Number.isInteger(val))indices.push(val)
 if(Array.isArray(val)||val instanceof Set||val instanceof Map){
 arrays.push({label:key,values:Array.from(val).slice(0,35).map(text)})
 }else scalars[key]=text(val).slice(0,120)
 }catch{}
 }
 for(const a of arrays)a.highlightIndices=indices.filter(i=>i>=0&&i<a.values.length)
 if(arrays.length||Object.keys(scalars).length)__steps.push({line,snapshot:{caption,arrays,scalars}})
 }
 function __value(line,vars,v){__record(line,[...vars,['valor',()=>v]],'Resultado da expressão');return v}
 ${source}
 const __answer=${name}(...__input)
 const __result=${mutate ? '__input[0]' : '__answer'}
 if(__steps.length===180)__steps.pop()
 __record(__steps.at(-1)?.line??1,[['Resultado',()=>__result]],'Resultado final')
 return __steps
 }`;
  return simulate(program, args);
}
