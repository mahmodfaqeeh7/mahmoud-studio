"""Every film shot of Ep9: name -> (source in inbox/ep9, in, out). Writes film.json for tools/film_media.py (max 4 s each, no sound)."""
import json, pathlib
CROP = {'mitty_trailer_2': '1920:798:0:142', 'up_married_hd': '1152:648:0:36', 'gd_alarm': '1240:670:20:18', 'mitty_leopard': '854:352:0:64', 'mitty_ending': '1280:534:0:94', 'gd_piano': '836:462:8:6'}
Z, E, N = 'mitty_leopard', 'mitty_ending', 'gd_piano'   # Mahmoud's own downloads
STILLS = {'w_life_cover': 'life_cover.jpg'}
W, U, B, L, G = 'mitty_trailer_2', 'up_married_hd', 'up_book', 'up_falls', 'gd_alarm'
CUTS = {
 'w_office': (W, 70.75, 72.0), 'w_covers': (W, 138.42, 141.75), 'w_desk': (W, 78.35, 80.0), 'w_neg': (W, 82.65, 84.7), 'w_sean': (W, 132.18, 133.88), 'w_look': (W, 74.38, 75.5), 'w_peek': (W, 86.05, 87.1), 'w_site': (W, 1.32, 3.4), 'w_type': (W, 8.43, 9.83),
 'w_wait': (W, 38.65, 42.6), 'w_jump': (W, 43.95, 46.6), 'w_boom': (W, 51.98, 53.25), 'w_dog': (W, 53.36, 55.05), 'w_dazed': (W, 55.98, 57.13), 'w_train': (W, 57.24, 58.46), 'w_alone': (W, 58.58, 59.68), 'w_platform': (W, 59.8, 63.6),
 'w_think': (W, 133.98, 135.5), 'w_heli': (W, 147.8, 149.0), 'w_see': (W, 155.0, 155.82), 'w_cheryl': (W, 168.85, 169.95), 'w_run': (W, 141.88, 143.42), 'w_run2': (W, 143.54, 144.68), 'w_in': (W, 145.62, 147.68), 'w_fall': (W, 166.85, 167.73), 'w_sk1': (W, 162.8, 163.7), 'w_sk2': (W, 163.8, 164.78),
 'u_carl': (U, 1.28, 5.18), 'u_house': (U, 12.5, 16.38), 'u_book': (U, 104.62, 106.33), 'u_pair': (U, 106.42, 108.43), 'u_mural': (U, 108.53, 112.5), 'u_mail': (U, 23.3, 27.2), 'u_jar': (U, 114.75, 116.7), 'u_coins': (U, 119.77, 122.42), 'u_coins2': (U, 122.5, 124.1), 'u_tyre': (U, 125.35, 127.2), 'u_sad': (U, 127.32, 129.38),
 'u_leg': (U, 131.22, 132.63), 'u_tree': (U, 134.45, 137.15), 'u_smash': (U, 137.22, 137.95), 'u_ok': (U, 138.05, 141.1), 'u_old': (U, 188.4, 192.35), 'u_travel': (U, 193.55, 196.36), 'u_basket': (U, 196.46, 198.55), 'u_hill': (U, 199.0, 202.95), 'u_hill2': (U, 203.0, 206.6), 'u_bed': (U, 209.0, 212.95), 'u_adv': (U, 223.62, 225.8), 'u_night': (U, 245.0, 248.9),
 'b_carl': (B, 6.85, 9.33), 'b_open': (B, 24.9, 28.8), 'b_stuff': (B, 34.5, 37.7), 'b_think': (B, 38.0, 41.9), 'b_turn': (B, 50.6, 53.25), 'b_p1': (B, 59.05, 62.9), 'b_p2': (B, 71.65, 75.5), 'b_p3': (B, 80.58, 83.56), 'b_p4': (B, 100.0, 103.38), 'b_note': (B, 110.6, 113.3), 'b_smile': (B, 113.42, 117.3), 'b_chair': (B, 124.0, 127.9), 'b_chair2': (B, 128.2, 132.1),
 'f_house': (L, 250.0, 253.9), 'f_falls': (L, 98.3, 102.2),
 'w_valley': (Z, 5.95, 8.8), 'w_two': (Z, 9.05, 12.95), 'w_photog': (Z, 24.98, 26.2), 'w_cat': (Z, 36.7, 39.85), 'w_cat2': (Z, 49.15, 52.0), 'w_smile': (Z, 95.2, 99.1), 'w_after': (Z, 58.9, 62.8),
 'w_kiosk': (E, 6.4, 10.3), 'w_life': (E, 14.05, 18.0), 'w_sit': (E, 21.8, 25.6), 'w_covers3': (E, 33.5, 36.3), 'w_both': (E, 25.85, 29.8),
 'g_play': (N, 5.2, 9.1), 'g_pan': (N, 0.6, 4.5), 'g_hands': (N, 9.68, 12.5), 'g_teacher': (N, 12.72, 16.6), 'g_phil': (N, 16.98, 20.9),
 'g_report': (G, 120.6, 124.5), 'g_report2': (G, 125.0, 128.9), 'g_559': (G, 2.5, 6.4), 'g_big': (G, 79.0, 82.6), 'g_wake': (G, 83.0, 86.9), 'g_window': (G, 106.2, 110.1), 'g_smash': (G, 167.6, 169.4), 'g_bed': (G, 157.3, 161.2),
}
EP = 'episode-009-empty-page'; OUT = f'episodes/{EP}/film'
def spec(): return {'sources': {'dir': 'inbox/ep9'}, 'out': f'public/{OUT}', 'clips': {k: {'src': f'{s}.mp4', 'in': a, 'out': b, **({'crop': CROP[s]} if s in CROP else {})} for k, (s, a, b) in CUTS.items()}, 'stills': STILLS}
if __name__ == '__main__':
    p = pathlib.Path(__file__).resolve().parents[1] / 'film.json'; p.write_text(json.dumps(spec(), indent=1) + '\n', encoding='utf-8'); print(len(CUTS), 'clips ->', p)
