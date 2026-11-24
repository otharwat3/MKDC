const fs = require('node:fs');
const ts = require('typescript');
const assert = require('node:assert/strict');
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,filename);
const {initialPlans,demoDate}=require('../src/app/demo/data.ts');
const {initialReceipts,initialExpenses,financialSummary,periodRange,previousRange}=require('../src/app/demo/finance.ts');
for (const [period,expected] of [['Day',60000],['Week',70000],['Month',170000],['Quarter',170000]]) {
 const f=financialSummary(initialReceipts,initialExpenses,initialPlans,demoDate,period);
 assert.equal(f.collected,expected,period);
 assert.equal(f.outstanding,100000);
 assert.equal(f.overdue,10000);
 assert.equal(f.expectedWeek,10000);
 assert.equal(f.expectedMonth,20000);
}
const month=financialSummary(initialReceipts,initialExpenses,initialPlans,demoDate,'Month');
assert.equal(month.spent,18000);assert.equal(month.net,152000);
assert.deepEqual(month.nextWeek,{start:'2026-10-26',end:'2026-11-01'});
assert.deepEqual(month.nextMonth,{start:'2026-11-01',end:'2026-11-30'});
assert.deepEqual(periodRange('Quarter','2026-01-05'),{start:'2026-01-01',end:'2026-01-05'});
assert.deepEqual(previousRange('Month','2026-03-31'),{start:'2026-02-01',end:'2026-02-28'});
assert.deepEqual(previousRange('Week','2026-10-25'),{start:'2026-10-12',end:'2026-10-18'});
const past=financialSummary(initialReceipts,initialExpenses,initialPlans,'2026-10-20','Month');
assert.equal(past.collected,100000);assert.equal(past.outstanding,170000);
const added={id:'test',treatmentId:101,installmentId:'301-2',date:demoDate,amount:2500.25,method:'Cash'};
const after=financialSummary([...initialReceipts,added],initialExpenses,initialPlans,demoDate,'Day');
assert.equal(after.collected,62500.25);assert.equal(after.outstanding,97499.75);assert.equal(after.overdue,7499.75);
const dates=initialReceipts.map(r=>r.date);assert.ok(dates.every(d=>d<=demoDate));
console.log('Financial checks passed: period boundaries, actual receipt dates, cash balance, forecasts, historical balances, partial payments.');
