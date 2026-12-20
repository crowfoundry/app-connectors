'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const path=require('node:path');
const specs=require('../server/tools.json');
function call(rows){
  const input=rows.map(([method,params],id)=>JSON.stringify({jsonrpc:'2.0',id,method,params})).join('\n')+'\n';
  const client=spawnSync(process.execPath,[path.join(__dirname,'../server/index.js')],{input,encoding:'utf8',env:{TAPE_CHECK_TOKEN:'invalid'}});
  assert.equal(client.status,0);
  assert(!client.stdout.includes('Bearer '));
  return client.stdout.trim().split('\n').map(JSON.parse);
}
test('Public contract is closed, discoverable and consistent',()=>{
  const api=require('../openapi.json');
  assert.equal(specs.length,31);
  assert.equal(new Set(specs.map(s=>s.name)).size,31);
  for(const s of specs){
    assert.equal(s.inputSchema.additionalProperties,false);
    assert.deepEqual(api.paths['/v1/'+s.name].post.requestBody.content['application/json'].schema,s.inputSchema);
  }
  const [init,resources,prompts,ping]=call([['initialize',{protocolVersion:'2025-11-25'}],['resources/list'],['prompts/list'],['ping']]);
  assert.equal(init.result.serverInfo.version,require('../manifest.json').version);
  assert.equal(resources.result.resources.length,3);assert.equal(prompts.result.prompts.length,3);assert.deepEqual(ping.result,{});
});
test('Reject arbitrary paths and inactive sessions without leaking secrets',()=>{
  const [a,b,c,d]=call([['tools/call',{name:'../secret'}],['tools/call',{name:'status'}],['resources/read',{uri:'file:///'}],['nonsense']]);
  assert.equal(a.error.code,-32602);assert(b.result.isError);
  assert.equal(c.error.code,-32602);assert.equal(d.error.code,-32601);
});
