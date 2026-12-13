import './language-links';
import { enableTheme } from './theme';
import { headerMenu, labelActions } from './mobile-menu';

addEventListener('DOMContentLoaded', () => {
  enableTheme();
  labelActions();
  headerMenu(['dataSourceTitle', 'entriesTitle', 'editorTitle', 'intentionsTitle']);
});
