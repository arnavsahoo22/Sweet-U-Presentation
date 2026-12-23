/** Hidden overview (key G): jump to any slide or state when something goes wrong. */
import type { Controller } from '../presentation/controller';
import { slideTitles, stops } from '../presentation/state-registry';

export class Navigator {
  private readonly root = document.createElement('div');
  private readonly buttons: HTMLButtonElement[] = [];

  constructor(private readonly controller: Controller) {
    this.root.id = 'navigator';
    this.root.hidden = true;
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-modal', 'true');
    this.root.setAttribute('aria-label', 'Go to a slide');

    const list = document.createElement('ol');
    slideTitles.forEach((title, i) => {
      const slide = i + 1;
      const item = document.createElement('li');
      const heading = document.createElement('h2');
      heading.textContent = `${slide}. ${title}`;
      item.append(heading);
      for (const state of stops.filter((s) => s.slide === slide)) {
        const button = document.createElement('button');
        button.type = 'button';
        button.tabIndex = -1;
        button.dataset.state = state.id;
        button.innerHTML = '<span></span>';
        button.firstElementChild!.textContent = state.id;
        button.append(state.name);
        button.addEventListener('click', () => { this.close(); controller.goTo(state.id); });
        item.append(button);
        this.buttons.push(button);
      }
      list.append(item);
    });
    const help = document.createElement('p');
    help.textContent = 'Arrow keys to choose, Enter to go, Escape or G to close';
    this.root.append(list, help);
    document.body.append(this.root);
  }

  get isOpen(): boolean { return !this.root.hidden; }

  open(): void {
    this.root.hidden = false;
    document.body.classList.remove('cursor-hidden');
    for (const b of this.buttons) b.toggleAttribute('aria-current', b.dataset.state === this.controller.state.id);
    this.buttons.find((b) => b.dataset.state === this.controller.state.id)?.focus();
  }

  close(): void {
    this.root.hidden = true;
    (document.activeElement as HTMLElement | null)?.blur();
  }

  handleKey(event: KeyboardEvent): void {
    const { key } = event;
    if (key === 'Enter' || key === ' ') return; // activates the focused button
    event.preventDefault();
    if (key === 'Escape' || key.toLowerCase() === 'g') this.close();
    else if (key === 'ArrowDown' || key === 'PageDown') this.move(1);
    else if (key === 'ArrowUp' || key === 'PageUp') this.move(-1);
    else if (key === 'Tab') this.move(event.shiftKey ? -1 : 1);
    else if (key === 'ArrowRight') this.moveSlide(1);
    else if (key === 'ArrowLeft') this.moveSlide(-1);
    else if (key === 'Home') this.buttons[0]!.focus();
    else if (key === 'End') this.buttons.at(-1)!.focus();
  }

  private get focused(): number { return Math.max(0, this.buttons.indexOf(document.activeElement as HTMLButtonElement)); }

  private move(step: number): void {
    const count = this.buttons.length;
    this.buttons[(this.focused + step + count) % count]!.focus();
  }

  private moveSlide(step: number): void {
    const slideOf = (i: number) => stops[i]!.slide;
    const slide = ((slideOf(this.focused) - 1 + step + slideTitles.length) % slideTitles.length) + 1;
    this.buttons.find((_, i) => slideOf(i) === slide)!.focus();
  }
}
