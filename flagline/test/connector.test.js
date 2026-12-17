const {test} = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const {connection, forward} = require('../server');
const token = 'Bearer ' + 'x'.repeat(43);
const config = url => JSON.stringify({url,headers:{Authorization:token,Cookie:'unused'}});
test('only Flagline loopback endpoints and exact credentials', () => {
  const valid = 'http://127.0.0.1:49191/mcp';
  assert.equal(connection(config(valid)).port,49191);
  for(const url of [valid+'?x',valid+'#x',valid.replace('127.0.0.1','example.org'),valid.replace('49191','22'),valid.replace('mcp','station')]) {
    assert.throws(()=>connection(config(url)));
  }
  assert.throws(()=>connection(config(valid).replace(token,'Bearer bad')));
});
test('passes one tool call, refuses redirects without replay',async t=>{
  let count=0;
  const server=http.createServer((req,res)=>{
    count++;
    assert.equal(req.url,'/mcp');
    assert.equal(req.headers.authorization,token);
    assert.equal(req.headers.cookie,undefined);
    assert.equal(req.headers['mcp-name'],'mesh_status');
    if(count===1) res.end(JSON.stringify({jsonrpc:'2.0',id:1,result:{}}));
    else res.writeHead(307,{Location:'/other'}).end();
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>server.close());
  const s=connection(config('http://127.0.0.1:'+server.address().port+'/mcp'));
  const r={jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'mesh_status',_meta:{'io.modelcontextprotocol/protocolVersion':'test'}}};
  assert.equal((await forward(s,r)).id,1);
  await assert.rejects(forward(s,r));
  assert.equal(count,2);
});
