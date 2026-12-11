'use strict';

// Linux exposes hardware temperatures in millidegrees Celsius. The marker is
// written by the resource collection shell command and parsed here so sensor
// selection stays testable without touching the host filesystem.
const CPU_TEMPERATURE_INPUT = '__SYSMON_CPU_TEMPERATURE__';

function cpuTemperatureCommand() {
  return [
    'for dir in /sys/class/hwmon/hwmon*; do',
    '  [ -d "$dir" ] || continue',
    '  name=$(cat "$dir/name" 2>/dev/null) || name=',
    '  for input in "$dir"/temp*_input; do',
    '    [ -f "$input" ] || continue',
    '    label=$(cat "${input%_input}_label" 2>/dev/null) || label=',
    '    raw=$(cat "$input" 2>/dev/null) || continue',
    "    printf 'hwmon\\t%s\\t%s\\t%s\\n' \"$name\" \"$label\" \"$raw\"",
    '  done',
    'done',
    'for dir in /sys/class/thermal/thermal_zone*; do',
    '  [ -d "$dir" ] || continue',
    '  type=$(cat "$dir/type" 2>/dev/null) || type=',
    '  raw=$(cat "$dir/temp" 2>/dev/null) || continue',
    "  printf 'thermal\\t%s\\t\\t%s\\n' \"$type\" \"$raw\"",
    'done',
  ].join('\n');
}

function sensorCelsius(raw) {
  if (raw === undefined || raw === null) return null;
  const value = Number(String(raw).trim()) / 1000;
  return Number.isFinite(value) && value > 0 && value < 150 ? value : null;
}

function isCpuHwmonLabel(driver, label) {
  if (/^(coretemp|k10temp|zenpower|cpu_thermal|cpu-thermal)$/i.test(driver)) return true;
  return /^(CPU(?:\b|[_ -])|Package id \d+|Tdie$|Tctl$|Tccd\d+$)/i.test(label);
}

function isCpuThermalZone(type) {
  return /^(x86_pkg_temp|cpu[-_]thermal|cpu[-_]temp|cpu)$/i.test(type);
}

function parseCpuTemperature(raw) {
  if (!raw) return null;
  const hwmon = [];
  const thermal = [];
  for (const line of String(raw).split('\n')) {
    if (!line) continue;
    const [kind, driver = '', label = '', value = ''] = line.replace(/\r$/, '').split('\t');
    const celsius = sensorCelsius(value);
    if (celsius === null) continue;
    if (kind === 'hwmon' && isCpuHwmonLabel(driver, label)) hwmon.push(celsius);
    else if (kind === 'thermal' && isCpuThermalZone(driver)) thermal.push(celsius);
  }
  const values = hwmon.length ? hwmon : thermal;
  return values.length ? Math.round(Math.max(...values) * 10) / 10 : null;
}

module.exports = { CPU_TEMPERATURE_INPUT, cpuTemperatureCommand, parseCpuTemperature };
