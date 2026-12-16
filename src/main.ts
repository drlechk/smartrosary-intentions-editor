import './project-links';
import { suggest, previewShape } from './line-breaks';
import './browser-hint';
import './language-links';
import { enableTheme } from './theme';
import { headerMenu, labelActions } from './mobile-menu';

addEventListener('DOMContentLoaded', () => {
  enableTheme();
  labelActions();
  headerMenu(['dataSourceTitle', 'entriesTitle', 'editorTitle', 'intentionsTitle']);
});

// The non-module editor also runs when opened directly from disk.
Object.assign(window, { suggestIntentionLines: suggest, previewShape });
