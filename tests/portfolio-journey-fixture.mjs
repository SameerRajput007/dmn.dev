// Interior positions of the published encounter windows, measured on the 40.7-unit runway.
export const encounterPositions = {
  inkfall: 8.75, aetheris: 20.06, moonfall: 25.37, horizon: 30.45, arcadia: 32.5, equinox: 34.9,
};

export async function seekJourney(page, fraction) {
  await page.locator('.journey').evaluate((journey, progress) => {
    window.scrollTo({
      top: journey.offsetTop + progress * (journey.offsetHeight - window.innerHeight),
      behavior: 'instant',
    });
  }, fraction);
}

export async function encounter(page, name) {
  await seekJourney(page, encounterPositions[name] / 40.7);
  const button = page.getByRole('button', {
    name: name === 'horizon' ? /EVENT HORIZON · EXPLORE/i : new RegExp(name + ' · EXPLORE WORLD', 'i'),
  });
  await button.waitFor();
  return button;
}

export async function chapter(page, id) {
  await page.locator('#' + id).evaluate(marker => {
    const bounds = marker.getBoundingClientRect();
    window.scrollTo({top: window.scrollY + bounds.top, behavior: 'instant'});
  });
  await page.locator('[data-beat-id="' + id + '"]').waitFor();
}
