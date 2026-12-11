'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { ResourceCollector } = require('../src/collectors/resource-collector');
const { CPU_TEMPERATURE_INPUT, parseCpuTemperature } = require('../src/collectors/cpu-temperature');
const { resourceCommandRunner } = require('./resource-fixture');

const cpuStat = 'cpu  10 0 10 80 0 0 0 0\ncpu0 1 0 1 8\n';

test('CPU temperature selection keeps CPU sensors and ignores unrelated hardware', () => {
  assert.equal(parseCpuTemperature(''), null);
  assert.equal(parseCpuTemperature(undefined), null);

  assert.equal(parseCpuTemperature([
    'hwmon\tcoretemp\tPackage id 0\t46500',
    'hwmon\tcoretemp\tCore 1\t62000',
  ].join('\n')), 62);

  assert.equal(parseCpuTemperature('hwmon\tk10temp\tTctl\t71250'), 71.3);
  assert.equal(parseCpuTemperature('hwmon\tnct6775\tCPU\t55000'), 55);
  assert.equal(parseCpuTemperature('hwmon\tnvme\tComposite\t90000'), null);
  assert.equal(parseCpuTemperature('thermal\tx86_pkg_temp\t\t51000'), 51);
  assert.equal(parseCpuTemperature('thermal\tacpitz\t\t48000'), null);
});

test('a valid hwmon CPU sensor wins over thermal zones and invalid values are ignored', () => {
  const table = [
    'hwmon\tcoretemp\tPackage id 0\t62000',
    'hwmon\tcoretemp\tCore 1\t0',
    'hwmon\tcoretemp\tCore 2\t200000',
    'thermal\tx86_pkg_temp\t\t51000',
  ].join('\n');
  assert.equal(parseCpuTemperature(table), 62);
});

test('resource collection reads CPU temperature in the same command and keeps unavailable explicit', async () => {
  const runner = resourceCommandRunner(async file => {
    if (file === '/proc/stat') return cpuStat;
    if (file === '/proc/loadavg') return '1.0 2.0 3.0 1/100 123';
    throw new Error('Unexpected file ' + file);
  }, { temperature: async () => 'hwmon\tcoretemp\tPackage id 0\t58500\nhwmon\tcoretemp\tCore 1\t61250' });
  const collector = new ResourceCollector({ commandRunner: runner, keys: ['cpu'] });
  const first = await collector.collect();
  assert.equal(first.cpu.usagePercent, null);
  assert.equal(first.cpu.temperatureCelsius, 61.3);
  assert.deepEqual(runner.commands.map(command => command.includes(CPU_TEMPERATURE_INPUT)), [true]);

  const missing = resourceCommandRunner(async file => {
    if (file === '/proc/stat') return cpuStat;
    if (file === '/proc/loadavg') return '1.0 2.0 3.0 1/100 123';
    throw new Error('Unexpected file ' + file);
  }, { temperature: async () => '' });
  const second = await new ResourceCollector({ commandRunner: missing, keys: ['cpu'] }).collect();
  assert.equal(second.cpu.temperatureCelsius, null);
});

test('CPU temperature state stays local to each monitored server', async () => {
  const make = (value) => new ResourceCollector({
    keys: ['cpu'],
    commandRunner: resourceCommandRunner(async file => {
      if (file === '/proc/stat') return cpuStat;
      if (file === '/proc/loadavg') return '1.0 2.0 3.0 1/100 123';
      throw new Error('Unexpected file ' + file);
    }, { temperature: async () => `hwmon\tcoretemp\tPackage id 0\t${value}` }),
  });
  const [a, b] = await Promise.all([make(42000).collect(), make(73500).collect()]);
  assert.equal(a.cpu.temperatureCelsius, 42);
  assert.equal(b.cpu.temperatureCelsius, 73.5);
});
