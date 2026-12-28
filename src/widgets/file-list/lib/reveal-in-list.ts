/**
 * Scrolls only the list, and only as far as its link needs to be seen. The
 * first link brings back the title above it too.
 */
export const revealInList = (list: Element, link: Element): void => {
  if (link === list.querySelector("a")) {
    list.scrollTop = 0;

    return;
  }

  const listBox = list.getBoundingClientRect();
  const linkBox = link.getBoundingClientRect();

  if (linkBox.top < listBox.top) {
    list.scrollTop -= listBox.top - linkBox.top;
  } else if (linkBox.bottom > listBox.bottom) {
    list.scrollTop += linkBox.bottom - listBox.bottom;
  }
};
