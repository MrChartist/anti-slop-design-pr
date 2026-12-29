// The one script of the site. Each page has some of these places and not others.
import { $, GUIDE, onWear, start, night, lights } from './core.mjs';
import { mountRoom } from './stage.mjs';
import { home } from './home.mjs';
import { learn } from './learn.mjs';

if ($('#wall')) home();
if ($('.learn')) learn();

/* a page for one kind of part: its first part runs at the top */
{ const hold = $('#lead'); if (hold) { const room = mountRoom(hold); room.show({ id: hold.dataset.shows, title: hold.dataset.title, file: `${GUIDE}show/${hold.dataset.kind}.js` }); onWear(() => room.wear()); } }

/* the switch in the foot is the same light as the one in the first sentence */
{ const l = $('#light'); if (l) l.onclick = lights; if (l) onWear(() => { l.ariaChecked = String(!night()); }); }

start();
