'use strict';
const { executionOptions } = require('../core/collection-context');

// Lists the current user's nvidia-smi processes in uninterruptible sleep. ps reads only /proc, so
// this check cannot block on the GPU driver itself.
const STUCK_QUERY = 'ps -o pid=,stat=,comm= -u "$(id -u)" | awk \'$2 ~ /^D/ && $3 == "nvidia-smi" { print $1 }\'';

// When the GPU driver stops responding, every nvidia-smi call blocks in the kernel and no signal can
// end it, so each further query would leave one more process behind. After an nvidia-smi call times
// out, queries are held back until none of the current user's nvidia-smi processes remain stuck.
class NvidiaDriverWatch {
  constructor({ commandRunner }) {
    this.commandRunner = commandRunner;
    this.suspected = false;
    this.check = null;
    this.stuckPids = [];
  }

  noteFailure(error) {
    if (error && error.code === 'ETIMEDOUT') this.suspected = true;
  }

  async available() {
    if (!this.suspected) return true;
    this.check ||= this.findStuck().finally(() => { this.check = null; });
    const stuck = await this.check;
    // A failed check leaves the driver state unknown; querying as before keeps GPU data available.
    if (stuck === null) return true;
    this.stuckPids = stuck;
    if (!stuck.length) this.suspected = false;
    return !stuck.length;
  }

  unresponsiveError() {
    return Object.assign(new Error('nvidia-smi in uninterruptible sleep (state D): PID ' + this.stuckPids.join(', ')),
      { code: 'GPU_DRIVER_UNRESPONSIVE' });
  }

  async findStuck() {
    try {
      const { stdout } = await this.commandRunner.execFile('sh', ['-c', STUCK_QUERY], executionOptions());
      const pids = stdout.split('\n').map((line) => line.trim()).filter(Boolean).map(Number);
      return pids.every((pid) => Number.isSafeInteger(pid) && pid > 0) ? pids : null;
    } catch {
      return null;
    }
  }
}

module.exports = { NvidiaDriverWatch };
