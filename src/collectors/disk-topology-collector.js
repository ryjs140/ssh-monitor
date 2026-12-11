'use strict';
const fs = require('node:fs/promises');
const { parseMountInfo, parseDfOutput, parseFindmntOutput } = require('../domain/disk');
const CAPACITY_ARGS = ['--kernel', '--tab-file', '/proc/self/fd/0', '--list', '--bytes', '--output', 'FSTYPE,SIZE,USED,AVAIL,USE%,TARGET', '--json'];
// Node gives a child process a socket as standard input, and Linux cannot reopen a socket through
// /proc/self/fd/0. cat passes the mount table on to findmnt through an ordinary pipe instead.
const FINDMNT_THROUGH_PIPE = 'cat | findmnt "$@"';

class DiskTopologyCollector {
  constructor({ commandRunner, fileReader = fs, getDiskConfig }) {
    Object.assign(this, { commandRunner, fileReader, getDiskConfig });
  }

  async collect() {
    const config = this.getDiskConfig();
    const mounts = parseMountInfo(await this.fileReader.readFile('/proc/self/mountinfo', 'utf8'), config);
    if (!mounts.length) return [];
    const options = { input: mounts.map(mount => mount.mountInfo).join('\n') + '\n' };
    try {
      const { stdout } = await this.commandRunner.execFile('sh', ['-c', FINDMNT_THROUGH_PIPE, 'sysmonitor-findmnt', ...CAPACITY_ARGS], options);
      return parseFindmntOutput(stdout, config);
    } catch (error) {
      if (['ETIMEDOUT', 'ABORT_ERR'].includes(error.code)) throw error;
      return this.collectWithDf(mounts, config);
    }
  }

  async collectWithDf(mounts, config) {
    try {
      const { stdout } = await this.commandRunner.execFile('df', ['-PTk', '--', ...mounts.map(mount => mount.mountPath)]);
      return parseDfOutput(stdout, config);
    } catch (error) {
      // df exits non-zero when any path fails, for example with permission denied, but still
      // reports the mounts it could measure.
      if (typeof error.stdout !== 'string') throw error;
      try {
        return parseDfOutput(error.stdout, config);
      } catch {
        throw error;
      }
    }
  }
}
module.exports = { DiskTopologyCollector };
