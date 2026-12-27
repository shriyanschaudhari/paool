# Data and picture licences

The code is under the MIT licence. These parts came from others and keep their own terms.

| What | Files | Source and terms |
|---|---|---|
| Rivers, roads, railways, lakes | `packs/pune/data/map.json` | © OpenStreetMap contributors, [ODbL 1.0](https://www.openstreetmap.org/copyright). If you change this data and share it, share it under the ODbL too. |
| Plan of Mahatma Phule Mandai (outline and wing positions) | `src/monuments/mandai.js` | © OpenStreetMap contributors, way 65486228, [ODbL 1.0](https://www.openstreetmap.org/copyright). The other city landmarks in `src/monuments/` are modelled in code; photographs were only looked at for reference and none is included. |
| Positions, turns and ground plans of the other Pune landmarks (Shaniwar Wada garden, Parvati hilltop, Omkareshwar, Tulshibaug, Nana Wada, Bhide Wada plot, Dagdusheth, Aga Khan Palace, Shinde Chhatri, Fergusson College, Pune station, Lakdi, Sangam and Fitzgerald bridges) | `packs/pune/pack.js`, `src/monuments/` | © OpenStreetMap contributors, [ODbL 1.0](https://www.openstreetmap.org/copyright). Heights and details were read from photographs, none of which are included. |
| Built-up area 1985 to 2015 | `packs/pune/data/settlement.png` | [World Settlement Footprint Evolution](https://download.geoservice.dlr.de/WSF_EVO/), DLR. Check the terms on that page before reuse, and credit DLR. |
| Land heights | `packs/pune/data/elevation.png`, `packs/india/data/` | [Terrain Tiles on AWS](https://registry.opendata.aws/terrain-tiles/), by Mapzen and its data providers. Attribution required. |
| Coastline and rivers of the subcontinent | `packs/india/data/` | [Natural Earth](https://www.naturalearthdata.com/), public domain. |
| Human bodies | `assets/bodies.json`, `assets/people.json` | Made from [MakeHuman](https://github.com/makehumancommunity/makehuman) base assets, CC0. |
| Skins, hair, brows and eyes | `assets/skin/` | Made with `tools/faces.py` from MakeHuman base assets and community assets by cutoff3d, onlytheghosts, rehmanpolanski, elvs, sonntag78 and the MakeHuman team, CC0. The skins were photographed from people of many origins and tinted here. |
| Spoken lines | `packs/pune/voice/` | Computer-made. Marathi and Prakrit: [Maya 2 Native](https://huggingface.co/maya-research/maya2-native), Apache-2.0, with the [Mimi](https://huggingface.co/kyutai/mimi) codec, CC BY 4.0 (Kyutai). British English: [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), Apache-2.0. No real person's voice is copied. See `tools/voice/README.md`. |
| Ground, wall and cloth photographs | `assets/tex/` | [Poly Haven](https://polyhaven.com/license), CC0. |
| Skies | `assets/sky/` | [Poly Haven](https://polyhaven.com/license), CC0: kloofendal_48d_partly_cloudy_puresky, qwantani_mid_morning_puresky, sunflowers_puresky, overcast_soil_puresky, qwantani_sunset_puresky. Resized and split into brightness ranges here. |
| Leaves | `assets/leaf/` | [ambientCG](https://docs.ambientcg.com/license/), CC0: LeafSet005, 013, 018, 022, 023, 024 and Foliage001, 002, 003, 006, 008. Cut out and arranged on one sheet here. |
| 3D library | loaded from jsDelivr | [three.js](https://github.com/mrdoob/three.js), MIT. |
| Fonts | loaded from Google Fonts | Mukta, Anek Devanagari, Tiro Devanagari Marathi, Baloo 2, SIL Open Font License. |

Old borders (`packs/india/realms.json`), the dating of the city before 1985, the logo and the event scenes are this project's own reconstructions.

## Portraits

Each picture was cropped and resized. Where the licence is CC BY-SA, the cropped picture is under the same licence.

| Person | File | Credit and source |
|---|---|---|
| Sant Dnyaneshwar | `packs/people/img/dnyaneshwar.jpg` | [Swapniladitya, CC BY-SA 4.0 (cropped)](https://commons.wikimedia.org/wiki/File:Dnyaneshwar2.jpg) |
| Sant Namdev | `packs/people/img/namdev.jpg` | [Laxman Pralhad Mule, Picture Merchant, Pandharpur, Public domain (cropped)](https://commons.wikimedia.org/wiki/File:Oleograph_of_Namdev,_ca.1920.jpg) |
| Sant Chokhamela | `packs/people/img/chokhamela.jpg` | [AviSonkar, CC BY-SA 4.0 (cropped)](https://commons.wikimedia.org/wiki/File:Sant_Chokhamela.jpg) |
| Sant Eknath | `packs/people/img/eknath.jpg` | [India Post, Government of India, Government Open Data License - India (GODL) (cropped)](https://commons.wikimedia.org/wiki/File:Eknath_2003_stamp_of_India.jpg) |
| Sant Tukaram | `packs/people/img/tukaram.jpg` | [Prabhat, Public domain (cropped)](https://commons.wikimedia.org/wiki/File:Sant_Tukaram.jpg) |
| Samarth Ramdas | `packs/people/img/ramdas.jpg` | [Sachin jahagirdar, CC BY-SA 3.0 (cropped)](https://commons.wikimedia.org/wiki/File:The_original_painting_of_samarth_ramdas_swami.jpg) |
| Rajmata Jijabai | `packs/people/img/jijabai.jpg` | [India Post, Government of India, Government Open Data License - India (GODL) (cropped)](https://commons.wikimedia.org/wiki/File:Jijabai_1999_stamp_of_India.jpg) |
| Chhatrapati Shivaji Maharaj | `packs/people/img/shivaji.jpg` | [Unknown author, Public domain (cropped)](https://commons.wikimedia.org/wiki/File:Shivaji_British_Museum.jpg) |
| Chhatrapati Sambhaji Maharaj | `packs/people/img/sambhaji.jpg` | [Unknown author, Public domain (cropped)](https://commons.wikimedia.org/wiki/File:Sambhaji_painting_late_17th_century.png) |
| Maharani Tarabai | `packs/people/img/tarabai.jpg` | [Baburao Painter, Public domain (cropped)](https://commons.wikimedia.org/wiki/File:Tarabai.jpg) |
| Peshwa Bajirao I | `packs/people/img/bajirao.jpg` | [Unknown author, Public domain (cropped)](https://commons.wikimedia.org/wiki/File:Baji_Rao_I.png) |
| Ahilyabai Holkar | `packs/people/img/ahilyabai.jpg` | [India Post, Government of India, Government Open Data License - India (GODL) (cropped)](https://commons.wikimedia.org/wiki/File:Ahilyabai_Holkar_1996_stamp_of_India.jpg) |
| Rani Lakshmibai | `packs/people/img/lakshmibai.jpg` | [Unknown author, Public domain (cropped)](https://commons.wikimedia.org/wiki/File:Rani_Lakshmibai_from_a_painting.jpg) |
| Jagannath Shankarseth | `packs/people/img/shankarseth.jpg` | [Mason Jackson / After Thomas Dewell Scott, Public domain (cropped)](https://commons.wikimedia.org/wiki/File:Jagannath_Sunkersett.jpg) |
| Mahatma Jotirao Phule | `packs/people/img/jyotirao.jpg` | [Apurba Biswas, CC0 (cropped)](https://commons.wikimedia.org/wiki/File:Mahatma_Jyotiba_Phule.jpg) |
| Savitribai Phule | `packs/people/img/savitribai.jpg` | [Ashish Bhatnagar, CC BY-SA 3.0 (cropped)](https://commons.wikimedia.org/wiki/File:Savitribai_Phule_statue,_Maharashtra_sadan,_New_Delhi.jpg) |
| Fatima Sheikh | `packs/people/img/fatima.jpg` | [Unknown author, Public domain (cropped)](https://commons.wikimedia.org/wiki/File:Savitribai_Phule_with_Fatima_Sheikh.jpg) |
| Justice M. G. Ranade | `packs/people/img/ranade.jpg` | [Andhra Patrika editors, Public domain (cropped)](https://commons.wikimedia.org/wiki/File:Mahadev_Govind_Ranade_garu1911.jpg) |
| Lokmanya Bal Gangadhar Tilak | `packs/people/img/tilak.jpg` | [Maharashtra Digital Archives, CC BY-SA 2.5 (cropped)](https://commons.wikimedia.org/wiki/File:Bal_Gangadhar_Tilak_1856-1920.jpg) |
| Gopal Krishna Gokhale | `packs/people/img/gokhale.jpg` | [Unknown author, Public domain (cropped)](https://commons.wikimedia.org/wiki/File:The_honourable_professor_G_K_Gokhale.jpg) |
| Gopal Ganesh Agarkar | `packs/people/img/agarkar.jpg` | [Unknown author, Public domain (cropped)](https://commons.wikimedia.org/wiki/File:Gopal_Ganesh_Agarkar.jpg) |
| Pandita Ramabai | `packs/people/img/ramabai.jpg` | [Ramabai Sarasvati, Pandita, 1858-1922, Public domain (cropped)](https://commons.wikimedia.org/wiki/File:Pandita_Ramabai_Sarasvati_1858-1922_front-page-portrait.jpg) |
| Dr. Anandibai Joshee | `packs/people/img/anandi.jpg` | [Unknown author, Public domain (cropped)](https://commons.wikimedia.org/wiki/File:Anandibai_Joshee,_Kei_Okami,_and_Tabat_M._Islambooly.jpg) |
| Maharshi Dhondo Keshav Karve | `packs/people/img/karve.jpg` | [India Post, Government of India, Government Open Data License - India (GODL) (cropped)](https://commons.wikimedia.org/wiki/File:Dhondo_Keshav_Karve_1958_stamp_of_India.jpg) |
| Rajarshi Shahu Maharaj | `packs/people/img/shahu.jpg` | [Devare & Co. : Bombay, Public domain (cropped)](https://commons.wikimedia.org/wiki/File:Maharajah_of_Kolhapur_1912.jpg) |
| Dr. B. R. Ambedkar | `packs/people/img/ambedkar.jpg` | [Unknown author, Public domain (cropped)](https://commons.wikimedia.org/wiki/File:Dr._Bhimrao_Ambedkar_(lighting).jpg) |
| Dadasaheb Phalke | `packs/people/img/phalke.jpg` | [Palaviprabhu at English Wikipedia, Public domain (cropped)](https://commons.wikimedia.org/wiki/File:Phalke.jpg) |
| Acharya Vinoba Bhave | `packs/people/img/vinoba.jpg` | [India Post, Government of India, Government Open Data License - India (GODL) (cropped)](https://commons.wikimedia.org/wiki/File:Vinoba_Bhave_1983_stamp_of_India.jpg) |
| Sane Guruji | `packs/people/img/sane-guruji.jpg` | [India Post, Government of India, Government Open Data License - India (GODL) (cropped)](https://commons.wikimedia.org/wiki/File:Pandurang_Sadashiv_Sane_2001_stamp_of_India.jpg) |
| Karmaveer Bhaurao Patil | `packs/people/img/bhaurao.jpg` | [India Post, Government of India, Government Open Data License - India (GODL) (cropped)](https://commons.wikimedia.org/wiki/File:Bhaurao_Patil_1988_stamp_of_India.jpg) |
| Sant Gadge Maharaj | `packs/people/img/gadge.jpg` | [India Post, Government of India, Government Open Data License - India (GODL) (cropped)](https://commons.wikimedia.org/wiki/File:Gadge_Maharaj_1998_stamp_of_India.jpg) |
| Rashtrasant Tukdoji Maharaj | `packs/people/img/tukdoji.jpg` | [India Post, Government of India, Government Open Data License - India (GODL) (cropped)](https://commons.wikimedia.org/wiki/File:Tukdoji_Maharaj_1995_stamp_of_India.jpg) |
| Annabhau Sathe | `packs/people/img/annabhau.jpg` | [India Post, Government of India, Government Open Data License - India (GODL) (cropped)](https://commons.wikimedia.org/wiki/File:Annabhau_Sathe_2019_stamp_of_India_2.jpg) |
| Bal Gandharva | `packs/people/img/bal-gandharva.jpg` | [Unknown author, Public domain (cropped)](https://commons.wikimedia.org/wiki/File:Bal_Gandharva.jpg) |
| P. L. Deshpande | `packs/people/img/pu-la.jpg` | [Parinitha Ravi, CC BY-SA 4.0 (cropped)](https://commons.wikimedia.org/wiki/File:PL_Deshpande.jpg) |
| V. Shantaram | `packs/people/img/shantaram.jpg` | [Filmindia 1940 magazine, Public domain (cropped)](https://commons.wikimedia.org/wiki/File:V._Shantaram_in_1940.jpg) |
| Lata Mangeshkar | `packs/people/img/lata.jpg` | [Bollywood Hungama, CC BY 3.0 (cropped)](https://commons.wikimedia.org/wiki/File:Lata_Mangeshkar_-_still_29065_crop.jpg) |
| Yashwantrao Chavan | `packs/people/img/chavan.jpg` | [India Post, Government of India, Government Open Data License - India (GODL) (cropped)](https://commons.wikimedia.org/wiki/File:Yashwantrao_Chavan_2010_stamp_of_India.jpg) |
| Baba Amte | `packs/people/img/baba-amte.jpg` | [India Post, Government of India, Government Open Data License - India (GODL) (cropped)](https://commons.wikimedia.org/wiki/File:Baba_Amte_2014_stamp_of_India.jpg) |
| Sindhutai Sapkal | `packs/people/img/sindhutai.jpg` | [President's Secretariat, Government Open Data License - India (GODL) (cropped)](https://commons.wikimedia.org/wiki/File:Ram_Nath_Kovind_presenting_the_Nari_Shakti_Puruskar_for_the_year_2017_to_Dr._Sindhutai_Sapkal_(cropped).jpg) |
| Dr. Jayant Narlikar | `packs/people/img/narlikar.jpg` | [Biswarup Ganguly, CC BY 3.0 (cropped)](https://commons.wikimedia.org/wiki/File:Jayant_Vishnu_Narlikar_-_Kolkata_2007-03-20_07324.jpg) |
| Dr. Raghunath Mashelkar | `packs/people/img/mashelkar.jpg` | [President's Secretariat, Government Open Data License - India (GODL) (cropped)](https://commons.wikimedia.org/wiki/File:The_President,_Shri_Pranab_Mukherjee_presenting_the_Padma_Vibhushan_Award_to_Dr._Raghunath_Anant_Mashelkar,_at_a_Civil_Investiture_Ceremony,_at_Rashtrapati_Bhavan,_in_New_Delhi_on_March_31,_2014.jpg) |
| Sunil Gavaskar | `packs/people/img/gavaskar.jpg` | [Bollywood Hungama, CC BY 3.0 (cropped)](https://commons.wikimedia.org/wiki/File:Sunil_Gavaskar_BH.jpg) |
| Sachin Tendulkar | `packs/people/img/tendulkar.jpg` | [British High Commission, New Delhi, CC BY-SA 2.0 (cropped)](https://commons.wikimedia.org/wiki/File:The_cricket_legend_Sachin_Tendulkar_at_the_Oval_Maidan_in_Mumbai_During_the_Duke_and_Duchess_of_Cambridge_Visit(26271019082).jpg) |
| Smita Patil | `packs/people/img/smita-patil.jpg` | [India Post, Government of India, Government Open Data License - India (GODL) (cropped)](https://commons.wikimedia.org/wiki/File:Smita_Patil_2013_stamp_of_India.jpg) |
| Rev. Narayan Vaman Tilak | `packs/people/img/nv-tilak.jpg` | [Bhaskar Krishna Ujagare, Public domain (cropped)](https://commons.wikimedia.org/wiki/File:Narayan_Vaman_Tilak.jpg) |
| Maharshi Vitthal Ramji Shinde | `packs/people/img/vr-shinde.jpg` | [Unknown author, Public domain (cropped)](https://commons.wikimedia.org/wiki/File:Vitthal_Ramji_Shinde.jpg) |
| Ramabai Ranade | `packs/people/img/ramabai-ranade.jpg` | [India Post, Government of India, Government Open Data License - India (GODL) (cropped)](https://commons.wikimedia.org/wiki/File:Ramabai_Ranade_1962_stamp_of_India.jpg) |
| Dr. Irawati Karve | `packs/people/img/irawati.jpg` | [Devanshi Rao, CC BY-SA 4.0 (cropped)](https://commons.wikimedia.org/wiki/File:Irawati_Karve.jpg) |
| Durga Khote | `packs/people/img/durga-khote.jpg` | [Unknown author, Public domain (cropped)](https://commons.wikimedia.org/wiki/File:Durga_Khote_(1938).jpg) |
| Zaheer Khan | `packs/people/img/zaheer.jpg` | [Ministry of Youth Affairs and Sports, Government Open Data License - India (GODL) (cropped)](https://commons.wikimedia.org/wiki/File:Shri_Zaheer_Khan_(Cricket),_in_2011_(cropped).jpg) |
| Avinash Sable | `packs/people/img/sable.jpg` | [U.S. Army, CC BY 2.0 (cropped)](https://commons.wikimedia.org/wiki/File:Avinash_Sable_-_3,000m_steeplechase_at_the_2020_Summer_Olympic_Games,_Tokyo,_Japan_(51352521594)_(cropped).jpg) |
| Vijay Tendulkar | `packs/people/img/vijay-tendulkar.jpg` | [Satyen K. Bordoloi, CC BY-SA 3.0 (cropped)](https://commons.wikimedia.org/wiki/File:Vijay_Tendulkar.jpg) |
