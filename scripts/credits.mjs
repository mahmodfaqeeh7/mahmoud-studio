// Show ElevenLabs credits for this month.  Usage: npm run credits
const KEY = process.env.ELEVENLABS_API_KEY;
const s = await (await fetch('https://api.elevenlabs.io/v1/user/subscription', {headers: {'xi-api-key': KEY}})).json();
const left = s.character_limit - s.character_count;
console.log(`ElevenLabs ${s.tier}: used ${s.character_count.toLocaleString()} / ${s.character_limit.toLocaleString()} · left ${left.toLocaleString()} · resets ${new Date(s.next_character_count_reset_unix * 1000).toLocaleString()}`);
