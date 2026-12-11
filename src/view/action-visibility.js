'use strict';

const ACTION_CONTEXTS = Object.freeze({
  editor: 'ssh-monitor.actionEditorVisible',
  window: 'ssh-monitor.actionWindowVisible',
  terminal: 'ssh-monitor.actionTerminalVisible',
  remoteWindow: 'ssh-monitor.actionRemoteWindowVisible',
});

const TITLE_CONTEXTS = Object.freeze({
  sidebarSsh: 'ssh-monitor.sidebarSshActive',
  sidebarFixed: 'ssh-monitor.sidebarFixedActive',
  editorSsh: 'ssh-monitor.editorSshActive',
});

function setActionVisibilityContexts(vscode, serverConfig, previous = null) {
  const actions = serverConfig && serverConfig.actions || {};
  const next = {};
  for (const [key, context] of Object.entries(ACTION_CONTEXTS)) {
    next[key] = actions[key] !== false;
    if ((!previous || previous[key] !== next[key]) && vscode.commands && vscode.commands.executeCommand) {
      vscode.commands.executeCommand('setContext', context, next[key]);
    }
  }
  return next;
}

function setTitleContexts(vscode, active = {}) {
  for (const [key, context] of Object.entries(TITLE_CONTEXTS)) {
    vscode.commands.executeCommand('setContext', context, active[key] === true);
  }
}

module.exports = { ACTION_CONTEXTS, TITLE_CONTEXTS, setActionVisibilityContexts, setTitleContexts };
