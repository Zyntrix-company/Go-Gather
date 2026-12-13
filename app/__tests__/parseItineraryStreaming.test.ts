import { parseItineraryText } from '../src/utils/parseItineraryText';

const full = 'Here is your plan\n\n**Mon 3 Mar**\n- 09:00 Breakfast (Cafe) · nice\n- 12:30 Lunch\n\n**Tue 4 Mar**\n- 10:00 Museum\n';

describe('parseItineraryText while streaming', () => {
  it('holds back a half-written last line', () => {
    const r = parseItineraryText('**Mon 3 Mar**\n- 09:00 Breakfast\n- 12:3', { streaming: true });
    expect(r!.days[0].items.map(i => i.time)).toEqual(['09:00']);
  });
  it('shows nothing until a day has a finished row', () => {
    expect(parseItineraryText('Plan\n\n**Mon 3 Mar**\n- 09:0', { streaming: true })).toBeNull();
  });
  it('grows day by day and matches the final parse when done', () => {
    const mid = parseItineraryText(full.slice(0, full.indexOf('**Tue') + 8), { streaming: true });
    expect(mid!.days).toHaveLength(1);
    expect(parseItineraryText(full, { streaming: true })!.days).toHaveLength(2);
    expect(parseItineraryText(full, { streaming: true })).toEqual(parseItineraryText(full));
  });
});
