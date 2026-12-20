
(function (global) {
  'use strict';

  // Stars: [id, name, raHours, decDeg, mag, bvColorIndex, constellation]
  // Coordinates in J2000.0 (hours, degrees)
  const STARS = [
    // Brightest & Navigation Stars + Key Constellation Vertices
    ['sirius', 'Sirius', 6.7525, -16.7161, -1.46, 0.00, 'Canis Major'],
    ['canopus', 'Canopus', 6.3992, -52.6957, -0.74, 0.15, 'Carina'],
    ['arcturus', 'Arcturus', 14.2610, 19.1824, -0.05, 1.23, 'Bootes'],
    ['vega', 'Vega', 18.6156, 38.7837, 0.03, 0.00, 'Lyra'],
    ['capella', 'Capella', 5.2782, 45.9980, 0.08, 0.80, 'Auriga'],
    ['rigel', 'Rigel', 5.2423, -8.2016, 0.13, -0.03, 'Orion'],
    ['procyon', 'Procyon', 7.6550, 5.2250, 0.34, 0.42, 'Canis Minor'],
    ['betelgeuse', 'Betelgeuse', 5.9195, 7.4071, 0.42, 1.85, 'Orion'],
    ['altair', 'Altair', 19.8464, 8.8683, 0.76, 0.22, 'Aquila'],
    ['aldebaran', 'Aldebaran', 4.5987, 16.5093, 0.86, 1.54, 'Taurus'],
    ['antares', 'Antares', 16.4901, -26.4320, 0.96, 1.83, 'Scorpius'],
    ['spica', 'Spica', 13.4199, -11.1613, 0.97, -0.23, 'Virgo'],
    ['pollux', 'Pollux', 7.7553, 28.0262, 1.14, 1.00, 'Gemini'],
    ['fomalhaut', 'Fomalhaut', 22.9608, -29.6222, 1.16, 0.09, 'Piscis Austrinus'],
    ['deneb', 'Deneb', 20.6905, 45.2803, 1.25, 0.09, 'Cygnus'],
    ['regulus', 'Regulus', 10.1395, 11.9672, 1.35, -0.11, 'Leo'],
    ['adhara', 'Adhara', 6.9771, -28.9721, 1.50, -0.21, 'Canis Major'],
    ['castor', 'Castor', 7.5767, 31.8883, 1.58, 0.03, 'Gemini'],
    ['shaula', 'Shaula', 17.5601, -37.1038, 1.62, -0.22, 'Scorpius'],
    ['bellatrix', 'Bellatrix', 5.4189, 6.3497, 1.64, -0.22, 'Orion'],
    ['elnath', 'Elnath', 5.4382, 28.6075, 1.65, -0.13, 'Taurus'],
    ['alnilam', 'Alnilam', 5.6036, -1.2019, 1.69, -0.19, 'Orion'],
    ['alnair', 'Alnair', 22.1372, -46.9610, 1.74, -0.13, 'Grus'],
    ['alnitak', 'Alnitak', 5.6793, -1.9426, 1.77, -0.21, 'Orion'],
    ['alioth', 'Alioth', 12.9005, 55.9598, 1.77, -0.02, 'Ursa Major'],
    ['dubhe', 'Dubhe', 11.0621, 61.7510, 1.79, 1.07, 'Ursa Major'],
    ['mirfak', 'Mirfak', 3.4054, 49.8612, 1.80, 0.48, 'Perseus'],
    ['wezen', 'Wezen', 7.1398, -26.3932, 1.83, 0.68, 'Canis Major'],
    ['sargas', 'Sargas', 17.6219, -42.9978, 1.86, 0.40, 'Scorpius'],
    ['kaus_aust', 'Kaus Australis', 18.4029, -34.3846, 1.85, -0.03, 'Sagittarius'],
    ['alkaid', 'Alkaid', 13.7923, 49.3133, 1.86, -0.19, 'Ursa Major'],
    ['menkalinan', 'Menkalinan', 5.9921, 44.9474, 1.90, 0.03, 'Auriga'],
    ['alhena', 'Alhena', 6.6285, 16.3993, 1.93, 0.00, 'Gemini'],
    ['polaris', 'Polaris', 2.5303, 89.2641, 1.98, 0.60, 'Ursa Minor'],
    ['mirzam', 'Mirzam', 6.3783, -17.9559, 1.98, -0.23, 'Canis Major'],
    ['alphard', 'Alphard', 9.4598, -8.6586, 1.98, 1.44, 'Hydra'],
    ['hamal', 'Hamal', 2.1196, 23.4624, 2.00, 1.15, 'Aries'],
    ['algieba', 'Algieba', 10.3329, 19.8415, 2.01, 1.15, 'Leo'],
    ['diphda', 'Diphda', 0.7265, -17.9866, 2.04, 1.02, 'Cetus'],
    ['nunki', 'Nunki', 18.9211, -26.2967, 2.05, -0.20, 'Sagittarius'],
    ['mirach', 'Mirach', 1.1622, 35.6206, 2.06, 1.58, 'Andromeda'],
    ['saiph', 'Saiph', 5.7959, -9.6696, 2.06, -0.17, 'Orion'],
    ['alpheratz', 'Alpheratz', 0.1398, 29.0904, 2.06, -0.11, 'Andromeda'],
    ['kochab', 'Kochab', 14.8451, 74.1555, 2.08, 1.47, 'Ursa Minor'],
    ['rasalhague', 'Rasalhague', 17.5822, 12.5600, 2.08, 0.15, 'Ophiuchus'],
    ['algol', 'Algol', 3.1361, 40.9556, 2.12, -0.05, 'Perseus'],
    ['denebola', 'Denebola', 11.8177, 14.5721, 2.14, 0.09, 'Leo'],
    ['almach', 'Almach', 2.0650, 42.3297, 2.17, 1.20, 'Andromeda'],
    ['mizar', 'Mizar', 13.3987, 54.9254, 2.23, 0.02, 'Ursa Major'],
    ['schedar', 'Schedar', 0.6751, 56.5373, 2.24, 1.17, 'Cassiopeia'],
    ['eltanin', 'Eltanin', 17.9434, 51.4889, 2.24, 1.52, 'Draco'],
    ['mintaka', 'Mintaka', 5.5334, -0.2991, 2.25, -0.22, 'Orion'],
    ['caph', 'Caph', 0.1529, 59.1498, 2.27, 0.34, 'Cassiopeia'],
    ['dshubba', 'Dschubba', 16.0056, -22.6217, 2.29, -0.12, 'Scorpius'],
    ['merak', 'Merak', 11.0307, 56.3824, 2.37, -0.02, 'Ursa Major'],
    ['izar', 'Izar', 14.7498, 27.0742, 2.37, 0.97, 'Bootes'],
    ['enif', 'Enif', 21.7364, 9.8750, 2.39, 1.52, 'Pegasus'],
    ['ankaa', 'Ankaa', 0.4381, -42.3060, 2.40, 1.09, 'Phoenix'],
    ['phecda', 'Phecda', 11.8972, 53.6948, 2.44, 0.00, 'Ursa Major'],
    ['sabik', 'Sabik', 17.1730, -15.7249, 2.43, 0.06, 'Ophiuchus'],
    ['scheat', 'Scheat', 23.0629, 28.0828, 2.44, 1.67, 'Pegasus'],
    ['aludra', 'Aludra', 7.4016, -29.3031, 2.45, -0.08, 'Canis Major'],
    ['alderamin', 'Alderamin', 21.3096, 62.5856, 2.45, 0.22, 'Cepheus'],
    ['navi', 'Gamma Cas', 0.9451, 60.7167, 2.47, -0.15, 'Cassiopeia'],
    ['markab', 'Markab', 23.0793, 15.2053, 2.49, -0.04, 'Pegasus'],
    ['menkar', 'Menkar', 3.0380, 4.0897, 2.54, 1.64, 'Cetus'],
    ['zosma', 'Zosma', 11.2351, 20.5237, 2.56, 0.12, 'Leo'],
    ['graffias', 'Acrab', 16.0906, -19.8054, 2.56, -0.07, 'Scorpius'],
    ['arneb', 'Arneb', 5.5455, -17.8223, 2.58, 0.21, 'Lepus'],
    ['ascella', 'Ascella', 19.0435, -29.8801, 2.60, 0.08, 'Sagittarius'],
    ['gemma', 'Alphecca', 15.5781, 26.7147, 2.22, -0.02, 'Corona Borealis'],
    ['algenib', 'Algenib', 0.2206, 15.1836, 2.83, -0.23, 'Pegasus'],
    ['ruchbah', 'Ruchbah', 1.4303, 60.2353, 2.68, 0.13, 'Cassiopeia'],
    ['segin', 'Segin', 1.9066, 63.6701, 3.35, -0.15, 'Cassiopeia'],
    ['muphrid', 'Muphrid', 13.9114, 18.3977, 2.68, 0.58, 'Bootes'],
    ['sheratan', 'Sheratan', 1.9107, 20.8080, 2.64, 0.13, 'Aries'],
    ['mesarthim', 'Mesarthim', 1.8919, 19.2940, 3.88, -0.01, 'Aries'],
    ['unukalhai', 'Unukalhai', 15.7378, 6.4256, 2.63, 1.17, 'Serpens'],
    ['tarazed', 'Tarazed', 19.7710, 10.6133, 2.72, 1.52, 'Aquila'],
    ['sadr', 'Sadr', 20.3705, 40.2567, 2.23, 0.67, 'Cygnus'],
    ['gienah_cyg', 'Gienah', 20.7702, 33.9703, 2.48, 1.02, 'Cygnus'],
    ['albireo', 'Albireo', 19.5126, 27.9597, 3.05, 1.13, 'Cygnus'],
    ['delta_cyg', 'Fawaris', 19.7496, 45.1308, 2.86, -0.03, 'Cygnus'],
    ['pherkad', 'Pherkad', 15.3455, 71.8340, 3.00, 0.05, 'Ursa Minor'],
    ['yildun', 'Yildun', 17.5369, 86.5864, 4.35, 0.02, 'Ursa Minor'],
    ['eps_umi', 'Urodelus', 16.7662, 82.0373, 4.21, 0.89, 'Ursa Minor'],
    ['zeta_umi', 'Akhfa al Farkadain', 15.7343, 77.7945, 4.29, 0.04, 'Ursa Minor'],
    ['eta_umi', 'Anwar al Farkadain', 16.2918, 75.7553, 4.95, 0.39, 'Ursa Minor'],
    ['megrez', 'Megrez', 12.2571, 57.0326, 3.32, 0.08, 'Ursa Major'],
    ['muscida', 'Muscida', 8.5042, 60.7182, 3.35, 0.84, 'Ursa Major'],
    ['talitha', 'Talitha', 8.9869, 48.0418, 3.14, 0.19, 'Ursa Major'],
    ['tania_aust', 'Tania Australis', 10.3722, 41.4995, 3.06, 1.58, 'Ursa Major'],
    ['alula_aust', 'Alula Australis', 11.3033, 31.5290, 3.79, 0.59, 'Ursa Major'],
    ['psi_uma', 'Ta Tsun', 11.1612, 44.4985, 3.01, 1.14, 'Ursa Major'],
    ['theta_uma', 'Al Haud', 9.5480, 51.6773, 3.17, 0.46, 'Ursa Major'],
    ['ups_uma', 'Upsilon UMa', 9.8498, 59.0387, 3.78, 0.29, 'Ursa Major'],
    ['46_lmi', 'Praecipua', 10.8878, 34.2149, 3.83, 1.04, 'Leo Minor'],
    ['beta_lmi', 'Beta LMi', 10.4644, 36.7072, 4.21, 0.90, 'Leo Minor'],
    ['21_lmi', '21 LMi', 10.1235, 35.2448, 4.48, 0.18, 'Leo Minor'],
    ['10_lmi', '10 LMi', 9.5698, 36.3976, 4.54, 0.92, 'Leo Minor'],
    ['alrai', 'Errai', 23.6559, 77.6323, 3.21, 1.03, 'Cepheus'],
    ['alfirk', 'Alfirk', 21.4774, 70.5607, 3.23, -0.22, 'Cepheus'],
    ['zeta_cep', 'Zeta Cep', 22.1810, 58.2013, 3.39, 1.57, 'Cepheus'],
    ['iota_cep', 'Iota Cep', 22.8278, 66.2004, 3.50, 1.05, 'Cepheus'],
    ['delta_cep', 'Delta Cep', 22.4864, 58.4152, 3.95, 0.60, 'Cepheus'],
    ['beta_cam', 'Beta Cam', 5.0575, 60.4422, 4.03, 0.92, 'Camelopardalis'],
    ['alpha_cam', 'Alpha Cam', 4.9009, 66.3427, 4.26, 0.03, 'Camelopardalis'],
    ['cs_cam', 'CS Cam', 3.4852, 59.9403, 4.21, 0.29, 'Camelopardalis'],
    ['7_cam', '7 Cam', 4.9539, 53.7523, 4.45, -0.02, 'Camelopardalis'],
    ['rastaban', 'Rastaban', 17.5072, 52.3014, 2.79, 0.98, 'Draco'],
    ['athamine', 'Athebyne', 16.3999, 61.5142, 2.73, 0.91, 'Draco'],
    ['thuban', 'Thuban', 14.0732, 64.3758, 3.67, -0.05, 'Draco'],
    ['ed_asich', 'Edasich', 15.4155, 58.9661, 3.29, 1.17, 'Draco'],
    ['kuma', 'Kuma', 17.5372, 55.1841, 4.88, 0.25, 'Draco'],
    ['grumium', 'Grumium', 17.8927, 56.8726, 3.75, 1.18, 'Draco'],
    ['aldhibah', 'Aldhibah', 17.1464, 65.7147, 3.17, -0.12, 'Draco'],
    ['chi_dra', 'Chi Dra', 18.3512, 72.7328, 3.57, 0.49, 'Draco'],
    ['gianfar', 'Giausar', 11.5234, 69.3311, 3.85, 1.62, 'Draco'],
    ['sulafat', 'Sulafat', 18.9824, 32.6896, 3.25, -0.05, 'Lyra'],
    ['sheliak', 'Sheliak', 18.8347, 33.3627, 3.52, 0.00, 'Lyra'],
    ['eps_lyr', 'Epsilon Lyr', 18.7390, 39.6703, 4.67, 0.18, 'Lyra'],
    ['delta2_lyr', 'Delta2 Lyr', 18.9082, 36.8986, 4.22, 1.68, 'Lyra'],
    ['alshain', 'Alshain', 19.9219, 6.4068, 3.71, 0.86, 'Aquila'],
    ['okab', 'Okab', 19.0902, 13.8635, 2.99, 0.01, 'Aquila'],
    ['theta_aql', 'Tseen Foo', 20.1883, -0.8215, 3.24, -0.07, 'Aquila'],
    ['lambda_aql', 'Althalimain', 19.1041, -4.8825, 3.43, -0.09, 'Aquila'],
    ['eta_aql', 'Eta Aql', 19.8744, 1.0057, 3.87, 0.79, 'Aquila'],
    ['nath', 'Beta Tau', 5.4382, 28.6075, 1.65, -0.13, 'Taurus'],
    ['tianguan', 'Zeta Tau', 5.6274, 21.1425, 2.97, -0.19, 'Taurus'],
    ['ain', 'Ain', 4.4777, 19.1804, 3.53, 1.01, 'Taurus'],
    ['hyadum1', 'Prima Hyadum', 4.3299, 15.6276, 3.65, 0.99, 'Taurus'],
    ['alcyone', 'Alcyone', 3.7914, 24.1051, 2.85, -0.09, 'Taurus'],
    ['meissa', 'Meissa', 5.5856, 9.9342, 3.39, -0.18, 'Orion'],
    ['hatsya', 'Hatysa', 5.5906, -5.9099, 2.75, -0.24, 'Orion'],
    ['tejat', 'Tejat', 6.3827, 22.5136, 2.87, 1.64, 'Gemini'],
    ['mebsuta', 'Mebsuta', 6.7322, 25.1311, 3.06, 1.40, 'Gemini'],
    ['wasat', 'Wasat', 7.3355, 21.9823, 3.53, 0.34, 'Gemini'],
    ['mekbuda', 'Mekbuda', 7.0685, 20.5703, 4.01, 0.79, 'Gemini'],
    ['alzirr', 'Alzirr', 6.7547, 12.8956, 3.35, 0.43, 'Gemini'],
    ['hassaleh', 'Hassaleh', 4.9499, 33.1661, 2.69, 1.53, 'Auriga'],
    ['mahasim', 'Mahasim', 5.9951, 37.2126, 2.65, -0.08, 'Auriga'],
    ['almaaz', 'Almaaz', 5.0329, 43.8233, 3.03, 0.54, 'Auriga'],
    ['algol_b', 'Rho Per', 3.0861, 38.8403, 3.32, 1.65, 'Perseus'],
    ['atik', 'Atik', 3.9022, 31.8836, 2.85, 0.12, 'Perseus'],
    ['zeta_per', 'Menkib', 3.9022, 31.8836, 2.85, 0.12, 'Perseus'],
    ['eps_per', 'Epsilon Per', 3.9641, 40.0102, 2.90, -0.18, 'Perseus'],
    ['gamma_per', 'Gamma Per', 3.0799, 53.5064, 2.91, 0.70, 'Perseus'],
    ['delta_per', 'Delta Per', 3.7155, 47.7876, 3.01, -0.13, 'Perseus'],
    ['zubenelgenubi', 'Zubenelgenubi', 14.8480, -16.0418, 2.75, 0.15, 'Libra'],
    ['zubeneschamali', 'Zubeneschamali', 15.2834, -9.3829, 2.61, -0.11, 'Libra'],
    ['brachium', 'Brachium', 15.0679, -25.2820, 3.25, 1.70, 'Libra'],
    ['kaus_med', 'Kaus Media', 18.3498, -29.8281, 2.72, 1.38, 'Sagittarius'],
    ['kaus_bor', 'Kaus Borealis', 18.4660, -25.4217, 2.82, 1.04, 'Sagittarius'],
    ['albaldah', 'Albaldah', 19.1627, -21.0236, 2.88, 0.35, 'Sagittarius'],
    ['tau_sgr', 'Tau Sgr', 19.1157, -27.6703, 3.32, 1.19, 'Sagittarius'],
    ['phi_sgr', 'Phi Sgr', 18.7606, -26.9908, 3.17, -0.11, 'Sagittarius'],
    ['alnasl', 'Alnasl', 18.0968, -30.4241, 2.98, 1.00, 'Sagittarius'],
    ['lesath', 'Lesath', 17.5127, -37.2958, 2.70, -0.22, 'Scorpius'],
    ['larawag', 'Larawag', 16.8361, -34.2932, 2.29, 1.15, 'Scorpius'],
    ['mu1_sco', 'Xamidimura', 16.8644, -38.0474, 3.00, -0.20, 'Scorpius'],
    ['eta_sco', 'Eta Sco', 17.2028, -43.2391, 3.32, 0.41, 'Scorpius'],
    ['theta_sco', 'Sargas', 17.6219, -42.9978, 1.86, 0.40, 'Scorpius'],
    ['iota1_sco', 'Iota1 Sco', 17.7932, -40.1269, 2.99, 0.51, 'Scorpius'],
    ['kappa_sco', 'Girtab', 17.7082, -39.0300, 2.39, -0.22, 'Scorpius'],
    ['pi_sco', 'Fang', 15.9809, -26.1141, 2.89, -0.19, 'Scorpius'],
    ['kornephoros', 'Kornephoros', 16.5037, 21.4896, 2.78, 0.94, 'Hercules'],
    ['zeta_her', 'Rutilicus', 16.6881, 31.6027, 2.81, 0.65, 'Hercules'],
    ['pi_her', 'Pi Her', 17.2508, 36.8092, 3.16, 1.44, 'Hercules'],
    ['eta_her', 'Eta Her', 16.7149, 38.9223, 3.48, 0.92, 'Hercules'],
    ['rasalgethi', 'Rasalgethi', 17.2441, 14.3903, 3.37, 1.44, 'Hercules'],
    ['sarin', 'Sarin', 17.2505, 24.8392, 3.12, 0.08, 'Hercules'],
    ['sadalsuud', 'Sadalsuud', 21.5260, -5.5712, 2.90, 0.83, 'Aquarius'],
    ['sadalmelik', 'Sadalmelik', 22.0964, -0.3199, 2.95, 0.98, 'Aquarius'],
    ['skat', 'Skat', 22.9108, -15.8208, 3.27, 0.07, 'Aquarius'],
    ['sadachbia', 'Sadachbia', 22.3608, -1.3874, 3.86, -0.06, 'Aquarius'],
    ['deneb_algedi', 'Deneb Algedi', 21.7840, -16.1273, 2.85, 0.29, 'Capricornus'],
    ['dabih', 'Dabih', 20.3502, -14.7815, 3.05, 0.79, 'Capricornus'],
    ['algedi', 'Algedi', 20.3013, -12.5449, 3.58, 1.07, 'Capricornus'],
    ['nashira', 'Nashira', 21.6685, -16.6623, 3.69, 0.32, 'Capricornus'],
    ['vindemiatrix', 'Vindemiatrix', 13.0363, 10.9592, 2.85, 0.94, 'Virgo'],
    ['porrima', 'Porrima', 12.6943, -1.4494, 2.74, 0.36, 'Virgo'],
    ['auva', 'Auva', 12.9267, 3.3975, 3.38, 1.65, 'Virgo'],
    ['heze', 'Heze', 13.5782, -0.5958, 3.38, 0.11, 'Virgo'],
    ['zavijava', 'Zavijava', 11.8448, 1.7647, 3.60, 0.55, 'Virgo'],
    ['syrma', 'Syrma', 14.2670, -5.9999, 4.08, 0.51, 'Virgo'],
    ['zosma_leo', 'Chertan', 11.2373, 15.4299, 3.33, 0.06, 'Leo'],
    ['rasalas', 'Rasalas', 9.8794, 26.0070, 3.88, 1.22, 'Leo'],
    ['adhhafera', 'Adhafera', 10.2782, 23.4173, 3.44, -0.05, 'Leo'],
    ['seginus', 'Seginus', 14.5347, 38.3083, 3.03, 0.19, 'Bootes'],
    ['nekkar', 'Nekkar', 15.0323, 40.3906, 3.49, 0.97, 'Bootes'],
    ['rho_boo', 'Rho Boo', 14.5305, 30.3714, 3.58, 1.29, 'Bootes'],
    ['alrescha', 'Alrescha', 2.0341, 2.7637, 3.82, 0.03, 'Pisces'],
    ['fum_al_samakah', 'Fum al Samakah', 23.0638, 3.8200, 4.49, -0.05, 'Pisces'],
    ['eta_psc', 'Alpherg', 1.5249, 15.3458, 3.62, 0.97, 'Pisces'],
    ['gamma_psc', 'Gamma Psc', 23.2858, 3.2823, 3.70, 0.92, 'Pisces'],
    ['omega_psc', 'Omega Psc', 23.9885, 6.8633, 4.03, 0.42, 'Pisces'],
    ['cebalrai', 'Cebalrai', 17.7245, 4.5673, 2.77, 1.16, 'Ophiuchus'],
    ['yed_prior', 'Yed Prior', 16.2392, -3.6943, 2.73, 1.58, 'Ophiuchus'],
    ['kappa_oph', 'Kappa Oph', 16.9612, 9.3750, 3.19, 1.15, 'Ophiuchus'],
    ['eta_oph', 'Sabik', 17.1730, -15.7249, 2.43, 0.06, 'Ophiuchus'],
    ['homam', 'Homam', 22.6911, 10.8314, 3.41, -0.09, 'Pegasus'],
    ['matar', 'Matar', 22.7167, 30.2212, 2.94, 0.86, 'Pegasus'],
    ['biham', 'Biham', 22.1704, 6.1979, 3.53, 0.08, 'Pegasus'],
    ['gomeisa', 'Gomeisa', 7.4525, 8.2893, 2.89, -0.09, 'Canis Minor'],
    ['gienah_crv', 'Gienah Corvi', 12.2634, -17.5419, 2.58, -0.11, 'Corvus'],
    ['kraz', 'Kraz', 12.5733, -23.3968, 2.65, 1.09, 'Corvus'],
    ['algorab', 'Algorab', 12.4978, -16.5154, 2.94, -0.05, 'Corvus'],
    ['minkar', 'Minkar', 12.1684, -22.6198, 3.02, 1.33, 'Corvus'],
    ['alchiba', 'Alchiba', 12.1399, -24.7289, 4.02, 0.32, 'Corvus'],
    ['acubens', 'Acubens', 8.9747, 11.8577, 4.26, 0.14, 'Cancer'],
    ['tarf', 'Tarf', 8.2752, 9.1855, 3.53, 1.48, 'Cancer'],
    ['asellus_aust', 'Asellus Australis', 8.7448, 18.1544, 3.94, 1.08, 'Cancer'],
    ['asellus_bor', 'Asellus Borealis', 8.7217, 21.4685, 4.66, 0.01, 'Cancer'],
    ['iota_cnc', 'Iota Cnc', 8.7782, 28.7599, 4.03, 1.01, 'Cancer'],
    ['mothallah', 'Mothallah', 1.8848, 29.5788, 3.42, 0.49, 'Triangulum'],
    ['beta_tri', 'Beta Tri', 2.1592, 34.9873, 3.00, 0.14, 'Triangulum'],
    ['gamma_tri', 'Gamma Tri', 2.2889, 33.8472, 4.03, 0.02, 'Triangulum']
  ];

  // Build quick lookup map by star ID
  const STAR_MAP = {};
  for (const s of STARS) {
    STAR_MAP[s[0]] = {
      id: s[0],
      name: s[1],
      ra: s[2],
      dec: s[3],
      mag: s[4],
      bv: s[5],
      constellation: s[6]
    };
  }

  // Constellations: { id, name, abbr, season, lines: [[starId1, starId2], ...] }
  const CONSTELLATIONS = [
    {
      id: 'uma', name: 'Ursa Major', abbr: 'UMa', season: 'Spring / Circumpolar North',
      lines: [
        ['dubhe', 'merak'], ['merak', 'phecda'], ['phecda', 'megrez'], ['megrez', 'dubhe'],
        ['megrez', 'alioth'], ['alioth', 'mizar'], ['mizar', 'alkaid'],
        ['dubhe', 'muscida'], ['muscida', 'ups_uma'], ['ups_uma', 'theta_uma'], ['theta_uma', 'talitha'],
        ['phecda', 'psi_uma'], ['psi_uma', 'tania_aust'], ['psi_uma', 'alula_aust']
      ]
    },
    {
      id: 'umi', name: 'Ursa Minor', abbr: 'UMi', season: 'All Year (North)',
      lines: [
        ['polaris', 'yildun'], ['yildun', 'eps_umi'], ['eps_umi', 'zeta_umi'],
        ['zeta_umi', 'kochab'], ['kochab', 'pherkad'], ['pherkad', 'eta_umi'], ['eta_umi', 'zeta_umi']
      ]
    },
    {
      id: 'cas', name: 'Cassiopeia', abbr: 'Cas', season: 'Autumn / Circumpolar North',
      lines: [
        ['caph', 'schedar'], ['schedar', 'navi'], ['navi', 'ruchbah'], ['ruchbah', 'segin']
      ]
    },
    {
      id: 'cep', name: 'Cepheus', abbr: 'Cep', season: 'Autumn / North',
      lines: [
        ['alderamin', 'alfirk'], ['alfirk', 'alrai'], ['alrai', 'iota_cep'],
        ['iota_cep', 'delta_cep'], ['delta_cep', 'zeta_cep'], ['zeta_cep', 'alderamin'], ['alfirk', 'iota_cep']
      ]
    },
    {
      id: 'cam', name: 'Camelopardalis', abbr: 'Cam', season: 'Winter / North',
      lines: [
        ['cs_cam', 'beta_cam'], ['beta_cam', '7_cam'], ['beta_cam', 'alpha_cam'], ['alpha_cam', 'cs_cam']
      ]
    },
    {
      id: 'dra', name: 'Draco', abbr: 'Dra', season: 'Summer / North',
      lines: [
        ['eltanin', 'rastaban'], ['rastaban', 'kuma'], ['kuma', 'grumium'], ['grumium', 'eltanin'],
        ['grumium', 'aldhibah'], ['aldhibah', 'chi_dra'], ['aldhibah', 'athamine'],
        ['athamine', 'ed_asich'], ['ed_asich', 'thuban'], ['thuban', 'gianfar']
      ]
    },
    {
      id: 'lmi', name: 'Leo Minor', abbr: 'LMi', season: 'Spring',
      lines: [
        ['10_lmi', '21_lmi'], ['21_lmi', 'beta_lmi'], ['beta_lmi', '46_lmi'], ['46_lmi', '10_lmi']
      ]
    },
    {
      id: 'ori', name: 'Orion', abbr: 'Ori', season: 'Winter',
      lines: [
        ['betelgeuse', 'bellatrix'], ['bellatrix', 'meissa'], ['meissa', 'betelgeuse'],
        ['betelgeuse', 'alnitak'], ['alnitak', 'alnilam'], ['alnilam', 'mintaka'], ['mintaka', 'bellatrix'],
        ['alnitak', 'saiph'], ['saiph', 'rigel'], ['rigel', 'mintaka']
      ]
    },
    {
      id: 'tau', name: 'Taurus', abbr: 'Tau', season: 'Winter',
      lines: [
        ['nath', 'ain'], ['ain', 'hyadum1'], ['hyadum1', 'aldebaran'], ['aldebaran', 'tianguan'],
        ['aldebaran', 'alcyone']
      ]
    },
    {
      id: 'gem', name: 'Gemini', abbr: 'Gem', season: 'Winter',
      lines: [
        ['castor', 'pollux'], ['castor', 'mebsuta'], ['mebsuta', 'tejat'],
        ['pollux', 'wasat'], ['wasat', 'mekbuda'], ['mekbuda', 'alhena'], ['wasat', 'alzirr']
      ]
    },
    {
      id: 'aur', name: 'Auriga', abbr: 'Aur', season: 'Winter',
      lines: [
        ['capella', 'menkalinan'], ['menkalinan', 'mahasim'], ['mahasim', 'nath'],
        ['nath', 'hassaleh'], ['hassaleh', 'almaaz'], ['almaaz', 'capella']
      ]
    },
    {
      id: 'cma', name: 'Canis Major', abbr: 'CMa', season: 'Winter',
      lines: [
        ['sirius', 'mirzam'], ['sirius', 'wezen'], ['wezen', 'adhara'], ['wezen', 'aludra'], ['sirius', 'adhara']
      ]
    },
    {
      id: 'cmi', name: 'Canis Minor', abbr: 'CMi', season: 'Winter',
      lines: [['procyon', 'gomeisa']]
    },
    {
      id: 'per', name: 'Perseus', abbr: 'Per', season: 'Autumn / Winter',
      lines: [
        ['mirfak', 'gamma_per'], ['mirfak', 'delta_per'], ['delta_per', 'eps_per'],
        ['eps_per', 'zeta_per'], ['mirfak', 'algol'], ['algol', 'algol_b']
      ]
    },
    {
      id: 'and', name: 'Andromeda', abbr: 'And', season: 'Autumn',
      lines: [
        ['alpheratz', 'mirach'], ['mirach', 'almach']
      ]
    },
    {
      id: 'peg', name: 'Pegasus', abbr: 'Peg', season: 'Autumn',
      lines: [
        ['markab', 'scheat'], ['scheat', 'alpheratz'], ['alpheratz', 'algenib'], ['algenib', 'markab'],
        ['markab', 'homam'], ['homam', 'biham'], ['biham', 'enif'], ['scheat', 'matar']
      ]
    },
    {
      id: 'cyg', name: 'Cygnus', abbr: 'Cyg', season: 'Summer / Autumn',
      lines: [
        ['deneb', 'sadr'], ['sadr', 'albireo'], ['delta_cyg', 'sadr'], ['sadr', 'gienah_cyg']
      ]
    },
    {
      id: 'lyr', name: 'Lyra', abbr: 'Lyr', season: 'Summer',
      lines: [
        ['vega', 'eps_lyr'], ['vega', 'delta2_lyr'], ['vega', 'sheliak'], ['sheliak', 'sulafat'], ['sulafat', 'delta2_lyr']
      ]
    },
    {
      id: 'aql', name: 'Aquila', abbr: 'Aql', season: 'Summer',
      lines: [
        ['tarazed', 'altair'], ['altair', 'alshain'], ['altair', 'theta_aql'],
        ['theta_aql', 'lambda_aql'], ['altair', 'okab'], ['alshain', 'eta_aql'], ['eta_aql', 'theta_aql']
      ]
    },
    {
      id: 'leo', name: 'Leo', abbr: 'Leo', season: 'Spring',
      lines: [
        ['regulus', 'algieba'], ['algieba', 'adhhafera'], ['adhhafera', 'rasalas'],
        ['algieba', 'zosma'], ['zosma', 'denebola'], ['denebola', 'zosma_leo'], ['zosma_leo', 'regulus'], ['zosma', 'zosma_leo']
      ]
    },
    {
      id: 'vir', name: 'Virgo', abbr: 'Vir', season: 'Spring',
      lines: [
        ['spica', 'heze'], ['heze', 'porrima'], ['porrima', 'zavijava'],
        ['porrima', 'auva'], ['auva', 'vindemiatrix'], ['heze', 'syrma'], ['syrma', 'spica']
      ]
    },
    {
      id: 'boo', name: 'Bootes', abbr: 'Boo', season: 'Spring / Summer',
      lines: [
        ['arcturus', 'muphrid'], ['arcturus', 'izar'], ['izar', 'nekkar'],
        ['nekkar', 'seginus'], ['seginus', 'rho_boo'], ['rho_boo', 'arcturus']
      ]
    },
    {
      id: 'crb', name: 'Corona Borealis', abbr: 'CrB', season: 'Summer',
      lines: [['gemma', 'izar']]
    },
    {
      id: 'her', name: 'Hercules', abbr: 'Her', season: 'Summer',
      lines: [
        ['kornephoros', 'zeta_her'], ['zeta_her', 'eta_her'], ['eta_her', 'pi_her'],
        ['pi_her', 'sarin'], ['sarin', 'kornephoros'], ['sarin', 'rasalgethi']
      ]
    },
    {
      id: 'sco', name: 'Scorpius', abbr: 'Sco', season: 'Summer',
      lines: [
        ['graffias', 'dshubba'], ['dshubba', 'pi_sco'], ['dshubba', 'antares'],
        ['antares', 'larawag'], ['larawag', 'mu1_sco'], ['mu1_sco', 'eta_sco'],
        ['eta_sco', 'theta_sco'], ['theta_sco', 'iota1_sco'], ['iota1_sco', 'kappa_sco'],
        ['kappa_sco', 'shaula'], ['shaula', 'lesath']
      ]
    },
    {
      id: 'sgr', name: 'Sagittarius', abbr: 'Sgr', season: 'Summer',
      lines: [
        ['alnasl', 'kaus_med'], ['kaus_med', 'kaus_aust'], ['kaus_aust', 'ascella'],
        ['ascella', 'phi_sgr'], ['phi_sgr', 'kaus_med'], ['kaus_med', 'kaus_bor'],
        ['kaus_bor', 'phi_sgr'], ['phi_sgr', 'nunki'], ['nunki', 'tau_sgr'], ['tau_sgr', 'ascella'],
        ['nunki', 'albaldah']
      ]
    },
    {
      id: 'lib', name: 'Libra', abbr: 'Lib', season: 'Summer',
      lines: [
        ['zubeneschamali', 'zubenelgenubi'], ['zubenelgenubi', 'brachium'], ['brachium', 'zubeneschamali']
      ]
    },
    {
      id: 'oph', name: 'Ophiuchus', abbr: 'Oph', season: 'Summer',
      lines: [
        ['rasalhague', 'cebalrai'], ['cebalrai', 'eta_oph'], ['eta_oph', 'yed_prior'],
        ['yed_prior', 'kappa_oph'], ['kappa_oph', 'rasalhague']
      ]
    },
    {
      id: 'aqr', name: 'Aquarius', abbr: 'Aqr', season: 'Autumn',
      lines: [
        ['sadalsuud', 'sadalmelik'], ['sadalmelik', 'sadachbia'], ['sadachbia', 'skat']
      ]
    },
    {
      id: 'cap', name: 'Capricornus', abbr: 'Cap', season: 'Autumn',
      lines: [
        ['algedi', 'dabih'], ['dabih', 'nashira'], ['nashira', 'deneb_algedi'], ['deneb_algedi', 'algedi']
      ]
    },
    {
      id: 'psc', name: 'Pisces', abbr: 'Psc', season: 'Autumn',
      lines: [
        ['eta_psc', 'alrescha'], ['alrescha', 'omega_psc'], ['omega_psc', 'gamma_psc'], ['gamma_psc', 'fum_al_samakah']
      ]
    },
    {
      id: 'ari', name: 'Aries', abbr: 'Ari', season: 'Autumn / Winter',
      lines: [['hamal', 'sheratan'], ['sheratan', 'mesarthim']]
    },
    {
      id: 'cnc', name: 'Cancer', abbr: 'Cnc', season: 'Winter / Spring',
      lines: [
        ['iota_cnc', 'asellus_bor'], ['asellus_bor', 'asellus_aust'], ['asellus_aust', 'acubens'], ['asellus_aust', 'tarf']
      ]
    },
    {
      id: 'crv', name: 'Corvus', abbr: 'Crv', season: 'Spring',
      lines: [
        ['gienah_crv', 'algorab'], ['algorab', 'kraz'], ['kraz', 'minkar'], ['minkar', 'gienah_crv'], ['minkar', 'alchiba']
      ]
    },
    {
      id: 'tri', name: 'Triangulum', abbr: 'Tri', season: 'Autumn',
      lines: [['mothallah', 'beta_tri'], ['beta_tri', 'gamma_tri'], ['gamma_tri', 'mothallah']]
    }
  ];

  // Asterisms
  const ASTERISMS = [
    {
      id: 'big_dipper', name: 'Big Dipper', constellation: 'Ursa Major',
      stars: ['dubhe', 'merak', 'phecda', 'megrez', 'alioth', 'mizar', 'alkaid'],
      lines: [['dubhe', 'merak'], ['merak', 'phecda'], ['phecda', 'megrez'], ['megrez', 'dubhe'], ['megrez', 'alioth'], ['alioth', 'mizar'], ['mizar', 'alkaid']]
    },
    {
      id: 'little_dipper', name: 'Little Dipper', constellation: 'Ursa Minor',
      stars: ['polaris', 'yildun', 'eps_umi', 'zeta_umi', 'kochab', 'pherkad', 'eta_umi'],
      lines: [['polaris', 'yildun'], ['yildun', 'eps_umi'], ['eps_umi', 'zeta_umi'], ['zeta_umi', 'kochab'], ['kochab', 'pherkad'], ['pherkad', 'eta_umi'], ['eta_umi', 'zeta_umi']]
    },
    {
      id: 'orions_belt', name: "Orion's Belt", constellation: 'Orion',
      stars: ['alnitak', 'alnilam', 'mintaka'],
      lines: [['alnitak', 'alnilam'], ['alnilam', 'mintaka']]
    },
    {
      id: 'summer_triangle', name: 'Summer Triangle', constellation: 'Lyra / Cygnus / Aquila',
      stars: ['vega', 'deneb', 'altair'],
      lines: [['vega', 'deneb'], ['deneb', 'altair'], ['altair', 'vega']]
    },
    {
      id: 'winter_triangle', name: 'Winter Triangle', constellation: 'Orion / Canis Major / Canis Minor',
      stars: ['betelgeuse', 'sirius', 'procyon'],
      lines: [['betelgeuse', 'sirius'], ['sirius', 'procyon'], ['procyon', 'betelgeuse']]
    },
    {
      id: 'great_square', name: 'Great Square of Pegasus', constellation: 'Pegasus / Andromeda',
      stars: ['markab', 'scheat', 'alpheratz', 'algenib'],
      lines: [['markab', 'scheat'], ['scheat', 'alpheratz'], ['alpheratz', 'algenib'], ['algenib', 'markab']]
    },
    {
      id: 'teapot', name: 'The Teapot', constellation: 'Sagittarius',
      stars: ['alnasl', 'kaus_med', 'kaus_aust', 'ascella', 'phi_sgr', 'kaus_bor', 'nunki', 'tau_sgr'],
      lines: [['alnasl', 'kaus_med'], ['kaus_med', 'kaus_aust'], ['kaus_aust', 'ascella'], ['ascella', 'phi_sgr'], ['phi_sgr', 'kaus_med'], ['kaus_med', 'kaus_bor'], ['kaus_bor', 'phi_sgr'], ['phi_sgr', 'nunki'], ['nunki', 'tau_sgr'], ['tau_sgr', 'ascella']]
    }
  ];

  // Deep-Sky Objects & Notable Periodic Comets / Showers
  const DEEP_SKY = [
    { id: 'm31', name: 'Andromeda Galaxy (M31)', type: 'Galaxy', ra: 0.712, dec: 41.269, mag: 3.4, constellation: 'Andromeda' },
    { id: 'm42', name: 'Orion Nebula (M42)', type: 'Nebula', ra: 5.588, dec: -5.391, mag: 4.0, constellation: 'Orion' },
    { id: 'm45', name: 'Pleiades (M45)', type: 'Open Cluster', ra: 3.783, dec: 24.117, mag: 1.6, constellation: 'Taurus' },
    { id: 'm44', name: 'Beehive Cluster (M44)', type: 'Open Cluster', ra: 8.673, dec: 19.667, mag: 3.7, constellation: 'Cancer' },
    { id: 'm13', name: 'Hercules Globular Cluster (M13)', type: 'Globular Cluster', ra: 16.695, dec: 36.461, mag: 5.8, constellation: 'Hercules' },
    { id: 'm8', name: 'Lagoon Nebula (M8)', type: 'Nebula', ra: 18.060, dec: -24.387, mag: 6.0, constellation: 'Sagittarius' },
    { id: 'm57', name: 'Ring Nebula (M57)', type: 'Planetary Nebula', ra: 18.893, dec: 33.029, mag: 8.8, constellation: 'Lyra' },
    { id: 'ngc869', name: 'Double Cluster in Perseus', type: 'Open Cluster', ra: 2.317, dec: 57.133, mag: 3.7, constellation: 'Perseus' }
  ];

  // Annual Meteor Showers: [name, startMonth, startDay, peakMonth, peakDay, endMonth, endDay, zhr, radiantRa, radiantDec, summary]
  const METEOR_SHOWERS = [
    {
      name: 'Quadrantid Meteor Shower',
      start: [1, 1], peak: [1, 3], end: [1, 10],
      zhr: '80–120/hr', ra: 15.3, dec: 49.0,
      summary: 'A sharp, bright New Year meteor shower radiating from Boötes—best seen after midnight.'
    },
    {
      name: 'Lyrid Meteor Shower',
      start: [4, 15], peak: [4, 22], end: [4, 29],
      zhr: '18/hr', ra: 18.1, dec: 34.0,
      summary: 'Ancient spring meteor shower near Vega known for bright dust trails and occasional surges.'
    },
    {
      name: 'Eta Aquariid Meteor Shower',
      start: [4, 19], peak: [5, 6], end: [5, 28],
      zhr: '50/hr', ra: 22.5, dec: -1.0,
      summary: 'Fast meteors created by debris from Halley’s Comet, best viewed in pre-dawn hours.'
    },
    {
      name: 'Perseid Meteor Shower',
      start: [7, 17], peak: [8, 12], end: [8, 24],
      zhr: '100/hr', ra: 3.2, dec: 58.0,
      summary: 'One of the year’s brightest and most reliable showers, famous for fast fireballs.'
    },
    {
      name: 'Orionid Meteor Shower',
      start: [10, 2], peak: [10, 21], end: [11, 7],
      zhr: '20/hr', ra: 6.3, dec: 16.0,
      summary: 'Swift October meteors from Halley’s Comet radiating near Orion’s club.'
    },
    {
      name: 'Leonid Meteor Shower',
      start: [11, 6], peak: [11, 17], end: [11, 30],
      zhr: '15/hr', ra: 10.1, dec: 22.0,
      summary: 'Fast meteors radiating from the Sickle of Leo, peaking before dawn.'
    },
    {
      name: 'Geminid Meteor Shower',
      start: [12, 4], peak: [12, 14], end: [12, 20],
      zhr: '120/hr', ra: 7.5, dec: 33.0,
      summary: 'The Geminids—always one of the year’s most anticipated meteor showers—reach their peak around December 13–14.'
    },
    {
      name: 'Ursid Meteor Shower',
      start: [12, 17], peak: [12, 22], end: [12, 26],
      zhr: '10/hr', ra: 14.5, dec: 76.0,
      summary: 'Solstice-week meteor shower radiating near the Little Dipper.'
    }
  ];

  // Generate deterministic faint background stars (~420) for visual depth on sky canvas
  const BG_STARS = [];
  (function generateBgStars() {
    let seed = 42197;
    function rand() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    for (let i = 0; i < 420; i++) {
      const ra = rand() * 24;
      const dec = Math.asin(2 * rand() - 1) * (180 / Math.PI);
      const mag = 3.6 + rand() * 2.2;
      const bv = -0.2 + rand() * 1.6;
      BG_STARS.push({ ra, dec, mag, bv });
    }
  })();

  function getActiveOrUpcomingShower(month, day, year = new Date().getUTCFullYear()) {
    const curVal = month * 100 + day;
    for (const s of METEOR_SHOWERS) {
      const sVal = s.start[0] * 100 + s.start[1];
      const eVal = s.end[0] * 100 + s.end[1];
      const isActive = sVal <= eVal
        ? (curVal >= sVal && curVal <= eVal)
        : (curVal >= sVal || curVal <= eVal);
      if (isActive) {
        return { ...s, active: true };
      }
    }
    // Otherwise find next upcoming shower with true calendar wrap-around across Dec -> Jan
    const curUtc = Date.UTC(year, month - 1, day);
    let best = METEOR_SHOWERS[0];
    let minDiff = Infinity;
    for (const s of METEOR_SHOWERS) {
      let peakUtc = Date.UTC(year, s.peak[0] - 1, s.peak[1]);
      if (peakUtc < curUtc) {
        peakUtc = Date.UTC(year + 1, s.peak[0] - 1, s.peak[1]);
      }
      const diff = peakUtc - curUtc;
      if (diff < minDiff) {
        minDiff = diff;
        best = s;
      }
    }
    return { ...best, active: false };
  }

  function angularSepDeg(ra1Hours, dec1Deg, ra2Hours, dec2Deg) {
    const d2r = Math.PI / 180;
    const ra1 = ra1Hours * 15 * d2r;
    const dec1 = dec1Deg * d2r;
    const ra2 = ra2Hours * 15 * d2r;
    const dec2 = dec2Deg * d2r;
    const cosSep = Math.sin(dec1) * Math.sin(dec2) +
      Math.cos(dec1) * Math.cos(dec2) * Math.cos(ra1 - ra2);
    return Math.acos(Math.max(-1, Math.min(1, cosSep))) * (180 / Math.PI);
  }

  function formatNameList(names) {
    if (names.length <= 1) return names[0] || '';
    if (names.length === 2) return `${names[0]} and ${names[1]}`;
    return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
  }

  function getSeasonalSolarEvent(month, day, lat) {
    const isNorth = lat >= 0;
    const key = month * 100 + day;
    if (key >= 319 && key <= 321) {
      return {
        id: 'solar-mar-equinox',
        category: 'solar',
        eyebrow: 'Sky Event Spotlight · Equinox',
        title: isNorth ? 'Vernal (Spring) Equinox' : 'Autumnal Equinox',
        summary: 'Day and night are nearly equal in length worldwide as the Sun crosses the celestial equator heading north.',
        buttonText: 'Locate Polaris',
        priority: 86,
        target: { kind: 'Star', name: 'Polaris', ra: 2.5303, dec: 89.2641, mag: 1.98, constellation: 'Ursa Minor' }
      };
    }
    if (key >= 620 && key <= 622) {
      return {
        id: 'solar-jun-solstice',
        category: 'solar',
        eyebrow: 'Sky Event Spotlight · Solstice',
        title: isNorth ? 'June Summer Solstice' : 'June Winter Solstice',
        summary: isNorth
          ? 'The Sun reaches its northernmost point in the sky, marking the shortest night and longest day in the Northern Hemisphere.'
          : 'The Sun reaches its northernmost point in the sky, bringing the longest night of the year for stargazing in the Southern Hemisphere.',
        buttonText: 'Locate Galactic Core',
        priority: 86,
        target: { kind: 'Nebula', ...DEEP_SKY[5] }
      };
    }
    if (key >= 922 && key <= 924) {
      return {
        id: 'solar-sep-equinox',
        category: 'solar',
        eyebrow: 'Sky Event Spotlight · Equinox',
        title: isNorth ? 'Autumnal Equinox' : 'Vernal (Spring) Equinox',
        summary: 'Day and night reach near-equal balance as the Sun crosses the celestial equator southward, ushering in crisp evening skies.',
        buttonText: 'Locate Andromeda',
        priority: 86,
        target: { kind: 'Galaxy', ...DEEP_SKY[0] }
      };
    }
    if (key >= 1220 && key <= 1222) {
      return {
        id: 'solar-dec-solstice',
        category: 'solar',
        eyebrow: 'Sky Event Spotlight · Solstice',
        title: isNorth ? 'December Winter Solstice' : 'December Summer Solstice',
        summary: isNorth
          ? 'The longest night of the year in the Northern Hemisphere—giving astronomers maximum hours of dark sky for planets, clusters, and nebulae.'
          : 'The Sun reaches its southernmost declination, bringing midsummer twilight skies to the Southern Hemisphere.',
        buttonText: 'Locate Orion Nebula',
        priority: 86,
        target: { kind: 'Nebula', ...DEEP_SKY[1] }
      };
    }
    return null;
  }

  function getSpaceEventSpotlights({ year, month, day, lat, lon, nightInfo, planets, AstroEngine }) {
    const events = [];
    const curYear = year || new Date().getUTCFullYear();
    const jdMidnight = AstroEngine && nightInfo
      ? AstroEngine.toJulianDate((nightInfo.sunsetMs + nightInfo.sunriseMs) / 2)
      : AstroEngine
        ? AstroEngine.toJulianDate(Date.UTC(curYear, month - 1, day, 18, 0))
        : null;

    const visiblePlanets = Array.isArray(planets)
      ? planets.filter(p => p && p.comment !== 'Not visible' && p.darkHours >= 0.3 && p.pos)
      : [];
    const nakedEyeVisible = visiblePlanets.filter(p =>
      ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'].includes(p.name)
    );

    // 1. Planet Parade / Multi-Planet Alignment
    if (visiblePlanets.length >= 5 || nakedEyeVisible.length >= 4) {
      const names = visiblePlanets.map(p => p.name);
      const lead = [...nakedEyeVisible, ...visiblePlanets].sort((a, b) => a.pos.mag - b.pos.mag)[0];
      events.push({
        id: 'planet-parade',
        category: 'parade',
        eyebrow: 'Sky Event Spotlight · Planet Parade',
        title: `Planet Parade: ${visiblePlanets.length} Planets Visible Tonight`,
        summary: `${formatNameList(names)} are all observable across tonight's sky—scan along the ecliptic arc after sunset or before dawn.`,
        buttonText: `Locate ${lead.name}`,
        priority: visiblePlanets.length >= 6 ? 96 : 92,
        target: { kind: 'Planet', ...lead.pos }
      });
    } else if (nakedEyeVisible.length === 3) {
      const names = nakedEyeVisible.map(p => p.name);
      const lead = [...nakedEyeVisible].sort((a, b) => a.pos.mag - b.pos.mag)[0];
      events.push({
        id: 'planet-lineup',
        category: 'parade',
        eyebrow: 'Sky Event Spotlight · Planetary Lineup',
        title: `3-Planet Lineup: ${names.join(', ')}`,
        summary: `${formatNameList(names)} are all visible in tonight's dark sky—follow the ecliptic line to spot all three without a telescope.`,
        buttonText: `Locate ${lead.name}`,
        priority: 72,
        target: { kind: 'Planet', ...lead.pos }
      });
    }

    // 2. Planetary Conjunctions & Moon-Planet Pairings
    for (let i = 0; i < nakedEyeVisible.length; i++) {
      for (let j = i + 1; j < nakedEyeVisible.length; j++) {
        const a = nakedEyeVisible[i];
        const b = nakedEyeVisible[j];
        const sep = angularSepDeg(a.pos.ra, a.pos.dec, b.pos.ra, b.pos.dec);
        if (sep <= 6.5) {
          const lead = a.pos.mag <= b.pos.mag ? a : b;
          events.push({
            id: `conj-${a.name}-${b.name}`,
            category: 'planet',
            eyebrow: 'Sky Event Spotlight · Conjunction',
            title: `${a.name} & ${b.name} Close Conjunction`,
            summary: `${a.name} (mag ${a.pos.mag}) and ${b.name} (mag ${b.pos.mag}) appear just ${sep.toFixed(1)}° apart in the sky tonight.`,
            buttonText: 'Locate Pairing',
            priority: 95 - sep * 0.5,
            target: { kind: 'Planet', ...lead.pos }
          });
        }
      }
    }

    const moon = nightInfo && nightInfo.moon ? nightInfo.moon : null;
    if (moon && moon.illuminationPct >= 4) {
      for (const p of nakedEyeVisible) {
        const sep = angularSepDeg(moon.ra, moon.dec, p.pos.ra, p.pos.dec);
        if (sep <= 7.0) {
          events.push({
            id: `moon-conj-${p.name}`,
            category: 'moon',
            eyebrow: 'Sky Event Spotlight · Lunar Pairing',
            title: `Moon & ${p.name} Conjunction`,
            summary: `The ${moon.phaseName.toLowerCase()} (${moon.illuminationPct.toFixed(0)}% lit) passes within ${sep.toFixed(1)}° of ${p.name} (mag ${p.pos.mag}) tonight.`,
            buttonText: `Locate ${p.name}`,
            priority: 90 - sep * 0.5,
            target: { kind: 'Planet', ...p.pos }
          });
        }
      }
    }

    // 3. Opposition & Greatest Elongation
    for (const p of visiblePlanets) {
      if (['Mars', 'Jupiter', 'Saturn'].includes(p.name) && p.pos.elongationDeg >= 166) {
        events.push({
          id: `opp-${p.name}`,
          category: 'planet',
          eyebrow: 'Sky Event Spotlight · Opposition',
          title: `${p.name} Near Opposition`,
          summary: `${p.name} is opposite the Sun at mag ${p.pos.mag} (${p.pos.elongationDeg.toFixed(0)}° elongation), shining near peak brilliance and visible almost all night.`,
          buttonText: `Locate ${p.name}`,
          priority: 94,
          target: { kind: 'Planet', ...p.pos }
        });
      } else if ((p.name === 'Venus' && p.pos.elongationDeg >= 42) || (p.name === 'Mercury' && p.pos.elongationDeg >= 19)) {
        const skySide = p.pos.isEvening ? 'evening western' : 'pre-dawn eastern';
        events.push({
          id: `elong-${p.name}`,
          category: 'planet',
          eyebrow: 'Sky Event Spotlight · Peak Elongation',
          title: `${p.name} High in the ${p.pos.isEvening ? 'Evening' : 'Morning'} Sky`,
          summary: `${p.name} reaches ${p.pos.elongationDeg.toFixed(0)}° from the Sun at mag ${p.pos.mag}, offering great viewing in the ${skySide} sky.`,
          buttonText: `Locate ${p.name}`,
          priority: 76,
          target: { kind: 'Planet', ...p.pos }
        });
      }
    }

    // 4. Solstice / Equinox
    const solarEvt = getSeasonalSolarEvent(month, day, lat);
    if (solarEvt) {
      events.push(solarEvt);
    }

    // 5. Active Meteor Showers
    const curVal = month * 100 + day;
    const activeShowers = METEOR_SHOWERS.filter(s => {
      const sVal = s.start[0] * 100 + s.start[1];
      const eVal = s.end[0] * 100 + s.end[1];
      return sVal <= eVal ? (curVal >= sVal && curVal <= eVal) : (curVal >= sVal || curVal <= eVal);
    });
    for (const s of activeShowers) {
      const peakUtc = Date.UTC(curYear, s.peak[0] - 1, s.peak[1]);
      const curUtc = Date.UTC(curYear, month - 1, day);
      const daysFromPeak = Math.abs((curUtc - peakUtc) / 86400000);
      const prio = daysFromPeak <= 1.5 ? 93 : 82 - Math.min(10, daysFromPeak);
      events.push({
        id: `shower-${s.name}`,
        category: 'meteor',
        eyebrow: 'Sky Event Spotlight · Meteor Shower',
        title: s.name,
        summary: `${s.summary} Expected peak rate: up to ${s.zhr}.`,
        buttonText: 'Locate Radiant',
        priority: prio,
        target: {
          kind: 'Meteor Shower Radiant',
          name: s.name,
          ra: s.ra,
          dec: s.dec,
          zhr: s.zhr,
          constellation: AstroEngine ? AstroEngine.findApproxConstellation(s.ra, s.dec) : ''
        }
      });
    }

    // 6. Lunar Highlights (Full / Supermoon / New Moon Dark-Sky Window)
    if (moon) {
      if (moon.illuminationPct >= 96) {
        const isSuper = moon.distKm && moon.distKm <= 362000;
        events.push({
          id: isSuper ? 'lunar-supermoon' : 'lunar-full',
          category: 'moon',
          eyebrow: isSuper ? 'Sky Event Spotlight · Supermoon' : 'Sky Event Spotlight · Lunar Phase',
          title: isSuper ? 'Supermoon Shining Tonight' : 'Full Moon Illumination',
          summary: `The Moon is ${moon.illuminationPct.toFixed(0)}% illuminated at ${Math.round(moon.distKm).toLocaleString()} km from Earth—ideal for lunar crater observation.`,
          buttonText: 'Locate Moon',
          priority: isSuper ? 89 : 80,
          target: { kind: 'Moon', ...moon }
        });
      } else if (moon.illuminationPct <= 4) {
        let bestDso = DEEP_SKY[0];
        if (AstroEngine && jdMidnight !== null) {
          let bestAlt = -90;
          for (const dso of DEEP_SKY) {
            const h = AstroEngine.equatorialToHorizontal(dso.ra, dso.dec, jdMidnight, lat, lon);
            if (h.alt > bestAlt) {
              bestAlt = h.alt;
              bestDso = dso;
            }
          }
        }
        events.push({
          id: 'lunar-new-darksky',
          category: 'dso',
          eyebrow: 'Sky Event Spotlight · Dark-Sky Window',
          title: 'New Moon — Prime Deep-Sky Night',
          summary: `With only ${moon.illuminationPct.toFixed(0)}% lunar glare, tonight offers optimal dark skies for faint galaxies, star clusters, and ${bestDso.name}.`,
          buttonText: 'Locate Deep Sky',
          priority: 83,
          target: { kind: bestDso.type, ...bestDso }
        });
      }
    }

    // 7. Best Deep-Sky Highlight Visible Tonight
    if (AstroEngine && jdMidnight !== null) {
      let topDso = null;
      let topAlt = -90;
      for (const dso of DEEP_SKY) {
        const h = AstroEngine.equatorialToHorizontal(dso.ra, dso.dec, jdMidnight, lat, lon);
        if (h.alt > topAlt) {
          topAlt = h.alt;
          topDso = dso;
        }
      }
      if (topDso && topAlt > 15) {
        events.push({
          id: `dso-${topDso.id}`,
          category: 'dso',
          eyebrow: 'Sky Event Spotlight · Deep Sky',
          title: `${topDso.name} High Tonight`,
          summary: `${topDso.type} in ${topDso.constellation} (mag ${topDso.mag}) climbs to ${Math.round(topAlt)}° altitude around midnight—a great binocular or telescope target.`,
          buttonText: 'Locate Target',
          priority: 54,
          target: { kind: topDso.type, ...topDso }
        });
      }
    }

    // 8. Upcoming Meteor Shower fallback if list is sparse
    if (activeShowers.length === 0) {
      const nextShower = getActiveOrUpcomingShower(month, day, curYear);
      const peakMonthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      events.push({
        id: `upcoming-${nextShower.name}`,
        category: 'meteor',
        eyebrow: 'Sky Event Spotlight · Upcoming Shower',
        title: `Upcoming: ${nextShower.name} (Peak ${peakMonthNames[nextShower.peak[0] - 1]} ${nextShower.peak[1]})`,
        summary: `${nextShower.summary} Expected peak rate: up to ${nextShower.zhr}.`,
        buttonText: 'Locate Radiant',
        priority: 40,
        target: {
          kind: 'Meteor Shower Radiant',
          name: nextShower.name,
          ra: nextShower.ra,
          dec: nextShower.dec,
          zhr: nextShower.zhr,
          constellation: AstroEngine ? AstroEngine.findApproxConstellation(nextShower.ra, nextShower.dec) : ''
        }
      });
    }

    events.sort((a, b) => b.priority - a.priority);
    return events;
  }

  function getConstellationCenter(constellation) {
    const ids = new Set();
    for (const [a, b] of constellation.lines) {
      ids.add(a);
      ids.add(b);
    }
    let sx = 0, sy = 0, sz = 0, count = 0;
    for (const id of ids) {
      const st = STAR_MAP[id];
      if (!st) continue;
      const raRad = st.ra * 15 * (Math.PI / 180);
      const decRad = st.dec * (Math.PI / 180);
      sx += Math.cos(decRad) * Math.cos(raRad);
      sy += Math.cos(decRad) * Math.sin(raRad);
      sz += Math.sin(decRad);
      count++;
    }
    if (!count) return { ra: 0, dec: 0 };
    const ra = ((Math.atan2(sy, sx) * 180 / Math.PI) / 15 + 24) % 24;
    const dec = Math.atan2(sz, Math.sqrt(sx * sx + sy * sy)) * 180 / Math.PI;
    return { ra, dec };
  }

  global.SkyCatalog = {
    STARS,
    STAR_MAP,
    BG_STARS,
    CONSTELLATIONS,
    ASTERISMS,
    DEEP_SKY,
    METEOR_SHOWERS,
    getActiveOrUpcomingShower,
    getSpaceEventSpotlights,
    getConstellationCenter
  };
})(window);
