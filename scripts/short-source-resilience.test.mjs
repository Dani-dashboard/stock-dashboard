import { test } from 'node:test';
import assert from 'node:assert/strict';
import { collectShortSources } from './short-source-resilience.mjs';
test('loan firewall failure does not discard successful KRX trading and balances', async () => {
 const r=await collectShortSources({trading:()=>[1],balance:()=>[2],loan:()=>{throw Error('blocked');}}, {}, 'today');
 assert.deepEqual(r.rows,{trading:[1],balance:[2],loan:[]});assert.equal(r.sources.loan.status,'error');assert.equal(r.sources.trading.status,'ok');
});
test('failure preserves original success timestamp and rows without marking them fresh', async()=>{
 const old={loan:{rows:[3],lastSuccessAt:'yesterday'}};
 const r=await collectShortSources({loan:()=>{throw Error('blocked');}},old,'today');
 assert.equal(r.sources.loan.status,'stale');assert.equal(r.sources.loan.lastSuccessAt,'yesterday');assert.deepEqual(r.cache,old);
});
test('empty response cannot erase last good rows; other stock jobs still succeed',async()=>{
 const r=await collectShortSources({trading:()=>[],balance:()=>[2]}, {trading:{rows:[1],lastSuccessAt:'old'}},'today');
 assert.deepEqual(r.rows.trading,[1]);assert.equal(r.sources.trading.status,'stale');assert.equal(r.sources.balance.status,'ok');
});
