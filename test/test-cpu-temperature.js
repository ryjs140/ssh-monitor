const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '..', 'extension.js'), 'utf8');
const collector = source.slice(source.indexOf('function getCpuTemperature()'), source.indexOf('function getMemInfo()'));
function sample(files) {
  const context = {
    fs: {
      readFileSync(file) {
        if (!(file in files)) throw new Error('Unreadable');
        return files[file];
      },
      readdirSync(dir) {
        const entries = Object.keys(files).filter(p => p.startsWith(dir + '/'))
          .map(p => p.slice(dir.length + 1).split('/')[0]);
        return [...new Set(entries)];
      },
    },
  };
  return vm.runInNewContext(collector + '\ngetCpuTemperature()', context);
}
const h = '/sys/class/hwmon/';
const t = '/sys/class/thermal/thermal_zone0/';
assert.equal(sample({}), null);
assert.equal(sample({ [h + 'hwmon0/name']: 'coretemp', [h + 'hwmon0/temp1_input']: '46500',
  [h + 'hwmon1/name']: 'coretemp', [h + 'hwmon1/temp1_input']: '62000' }), 62);
assert.equal(sample({ [h + 'hwmon0/name']: 'k10temp', [h + 'hwmon0/temp1_input']: '71250' }), 71.3);
assert.equal(sample({ [h + 'hwmon0/name']: 'nvme', [h + 'hwmon0/temp1_input']: '90000',
  [t + 'type']: 'x86_pkg_temp', [t + 'temp']: '51000' }), 51);
assert.equal(sample({ [h + 'hwmon0/name']: 'nct6775', [h + 'hwmon0/temp2_label']: 'CPU',
  [h + 'hwmon0/temp2_input']: '55000' }), 55);
for (const value of ['', 'bad', '0', '-1000', '200000']) {
  assert.equal(sample({ [h + 'hwmon0/name']: 'coretemp', [h + 'hwmon0/temp1_input']: value }), null);
}
assert.equal(sample({ [t + 'type']: 'acpitz', [t + 'temp']: '48000' }), null);
console.log('CPU temperature: sensor selection, multiple sockets, fallback and unavailable cases passed.');
