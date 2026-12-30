// The table of every button in every state. Apart from makes.mjs because it reads the part from disk, and makes.mjs also runs in a browser.
import { component } from './components.mjs';

export const STATES = [['Ready', ''], ['Under the pointer', 'is-over'], ['Going down', 'is-down'], ['Reached by keyboard', 'is-focus'], ['Working', 'busy'], ['Not yet', 'off']];
const LEVELS = [['main', 'Take ₹350', 'Taking…'], ['second', 'Text Asha', 'Sending…'], ['quiet', 'Print', 'Printing…'], ['destroy', 'Delete', 'Deleting…']];
/** Every level in every state, in the tokens of the page it is put on. The buttons are the real ones: their styles come from the part itself. */
export function sheet() {
  const css = component('buttons').html.match(/<style>([\s\S]*?)\/\* The situation \*\//)[1].trim();
  // Only the first column is alive; the others are pictures of a state, so nobody should land on them.
  const cell = ([level, word, busy], [name, s]) => `<td${s ? ' inert' : ''}><button class="c-btn ${level}${/^is-/.test(s) ? ` ${s}` : ''}" type="button"${s === 'busy' ? ' aria-busy="true"' : s === 'off' ? ' aria-disabled="true"' : ''}><span class="face">${s === 'busy' ? busy : word}</span></button></td>`;
  return `<style>
${css}
.c-states{overflow-x:auto;padding:4px 4px 12px}
.c-states td .c-btn{max-width:none}
.c-states td .c-btn .face{min-width:max-content}
.c-states table{border-collapse:separate;border-spacing:0 var(--space-3)}
.c-states :is(th,td){padding:0 var(--space-4) 0 0;text-align:left;vertical-align:middle;white-space:nowrap}
.c-states thead th{color:var(--muted);font-size:var(--text-1);font-weight:500}
.c-states tbody th{font-weight:650}
</style>
<div class="c-states" role="region" aria-label="Every button in every state" tabindex="0"><table><thead><tr><td></td>${STATES.map(([n]) => `<th scope="col">${n}</th>`).join('')}</tr></thead><tbody>
${LEVELS.map((l, i) => `<tr><th scope="row">${['Main', 'Second', 'Quiet', 'Destroys'][i]}</th>${STATES.map((s) => cell(l, s)).join('')}</tr>`).join('\n')}
</tbody></table></div>`;
}
