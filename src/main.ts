import './styles/main.scss';
import { initNavigation } from './scripts/navigation';
import { initFlow } from './scripts/flow';
import { initForm } from './scripts/form';
import { initEmailBuilder } from './scripts/email-builder';
import { initOffcanvas } from './scripts/offcanvas';

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initFlow();
  initForm();
  initEmailBuilder();
  initOffcanvas('privacy-policy');
});
