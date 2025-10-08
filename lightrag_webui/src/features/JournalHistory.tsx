import { useState, useEffect, useRef, useCallback } from 'react'
import Button from '@/components/ui/Button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { cn } from '@/lib/utils'
import { PlusIcon, CalendarIcon, ClockIcon, MountainIcon, SparklesIcon } from 'lucide-react'

// Complex charcoal-style mountain background component - Memory Heavy Edition
function CharcoalMountainBackground({ charcoalActive }: { charcoalActive: boolean }) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute inset-0 opacity-25">
        <svg viewBox="0 0 2500 2500" className="w-full h-full">
          {/* Ultra-distant background haze */}
          <g className="text-foreground/5">
            <path d="M0 2500 L300 2200 Q600 1900 900 2000 T1500 1700 L1800 1800 Q2100 1500 2400 1600 T2500 1400 L2500 2500 Z" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" opacity="0.3" />
            <path d="M0 2500 L250 2300 Q500 2100 750 2200 T1250 2000 L1450 2100 Q1750 1900 2050 2000 T2450 1800 L2500 1850 L2500 2500 Z" fill="none" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round" opacity="0.2" />
          </g>

          {/* Distant background mountains - subtle */}
          <g className="text-foreground/10">
            <path d="M0 2500 L150 2100 Q350 1900 550 2000 T850 1800 L1050 1900 Q1250 1700 1450 1800 T1850 1600 L2050 1700 Q2250 1500 2450 1600 L2500 1550 L2500 2500 Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M0 2500 L100 2150 Q300 1950 500 2050 T800 1850 L900 1950 Q1100 1750 1300 1850 T1700 1650 L1850 1750 Q2050 1550 2250 1650 T2500 1450 L2500 2500 Z" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            {/* Subtle charcoal breaks */}
            <path d="M400 2000 Q420 1990 440 1995" fill="none" stroke="currentColor" strokeWidth="0.5" strokeLinecap="round" />
            <path d="M700 1850 Q720 1840 740 1845" fill="none" stroke="currentColor" strokeWidth="0.4" strokeLinecap="round" />
            <path d="M1000 1900 Q1020 1890 1040 1895" fill="none" stroke="currentColor" strokeWidth="0.6" strokeLinecap="round" />
            <path d="M1400 1750 Q1420 1740 1440 1745" fill="none" stroke="currentColor" strokeWidth="0.5" strokeLinecap="round" />
            <path d="M1800 1650 Q1820 1640 1840 1645" fill="none" stroke="currentColor" strokeWidth="0.4" strokeLinecap="round" />
            <path d="M2200 1550 Q2220 1540 2240 1545" fill="none" stroke="currentColor" strokeWidth="0.6" strokeLinecap="round" />
            {/* Dust haze */}
            <circle cx="600" cy="1950" r="0.5" fill="currentColor" opacity="0.2" />
            <circle cx="1200" cy="1800" r="0.3" fill="currentColor" opacity="0.15" />
            <circle cx="1800" cy="1700" r="0.4" fill="currentColor" opacity="0.25" />
          </g>

          {/* Mid-distant mountains - building complexity */}
          <g className="text-foreground/18">
            <path d="M0 2500 L80 1900 C200 1700 400 1750 600 1650 S1000 1500 1200 1550 C1400 1450 1600 1500 1800 1400 S2200 1250 2400 1300 C2500 1250 2500 2500 Z" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M0 2500 L60 1950 C180 1750 380 1800 580 1700 S980 1550 1180 1600 C1380 1500 1580 1550 1780 1450 S2180 1300 2380 1350 C2480 1300 2500 2500 Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            {/* More broken fragments */}
            <path d="M300 1800 Q320 1790 340 1795 Q350 1798 360 1795" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
            <path d="M600 1700 Q620 1690 640 1695 Q650 1698 660 1695 Q670 1692 680 1695" fill="none" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" />
            <path d="M900 1600 Q920 1590 940 1595 Q950 1598 960 1595 Q970 1592 980 1595" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M1200 1550 Q1220 1540 1240 1545 Q1250 1548 1260 1545 Q1270 1542 1280 1545" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
            <path d="M1500 1450 Q1520 1440 1540 1445 Q1550 1448 1560 1445 Q1570 1442 1580 1445" fill="none" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
            <path d="M1800 1400 Q1820 1390 1840 1395 Q1850 1398 1860 1395 Q1870 1392 1880 1395 Q1890 1398 1900 1395 Q1910 1392 1920 1395" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
            <path d="M2100 1300 Q2120 1290 2140 1295 Q2150 1298 2160 1295 Q2170 1292 2180 1295" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
            {/* Mid-layer dust */}
            <circle cx="450" cy="1850" r="0.6" fill="currentColor" opacity="0.3" />
            <circle cx="750" cy="1750" r="0.4" fill="currentColor" opacity="0.35" />
            <circle cx="1050" cy="1650" r="0.5" fill="currentColor" opacity="0.25" />
            <circle cx="1350" cy="1550" r="0.7" fill="currentColor" opacity="0.3" />
            <circle cx="1650" cy="1450" r="0.4" fill="currentColor" opacity="0.4" />
            <circle cx="1950" cy="1350" r="0.6" fill="currentColor" opacity="0.2" />
            <ellipse cx="800" cy="1720" rx="1.5" ry="0.5" fill="currentColor" opacity="0.2" />
            <ellipse cx="1400" cy="1520" rx="1.2" ry="0.4" fill="currentColor" opacity="0.25" />
          </g>

          {/* Closer mid-ground - increasing detail */}
          <g className="text-foreground/25">
            <path d="M0 2500 L40 1700 C160 1500 320 1550 480 1450 S880 1300 1040 1350 C1200 1250 1360 1300 1520 1200 S1920 1050 2080 1100 C2240 1000 2400 1050 2500 950 C2500 2500 Z" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M0 2500 L25 1750 C145 1550 305 1600 465 1500 S865 1350 1025 1400 C1185 1300 1345 1350 1505 1250 S1905 1100 2065 1150 C2225 1050 2385 1100 2495 1050 C2500 2500 Z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            {/* Detailed fragments */}
            <path d="M200 1600 Q220 1590 240 1595 Q250 1598 260 1595 Q270 1592 280 1595 Q290 1598 300 1595" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M500 1500 Q520 1490 540 1495 Q550 1498 560 1495 Q570 1492 580 1495 Q590 1498 600 1495" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M800 1400 Q820 1390 840 1395 Q850 1398 860 1395 Q870 1392 880 1395 Q890 1398 900 1395" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M1100 1350 Q1120 1340 1140 1345 Q1150 1348 1160 1345 Q1170 1342 1180 1345 Q1190 1348 1200 1345" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M1400 1250 Q1420 1240 1440 1245 Q1450 1248 1460 1245 Q1470 1242 1480 1245 Q1490 1248 1500 1245" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M1700 1200 Q1720 1190 1740 1195 Q1750 1198 1760 1195 Q1770 1192 1780 1195 Q1790 1198 1800 1195" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            <path d="M2000 1100 Q2020 1090 2040 1095 Q2050 1098 2060 1095 Q2070 1092 2080 1095 Q2090 1098 2100 1095 Q2110 1092 2120 1095 Q2130 1098 2140 1095 Q2150 1092 2160 1095 Q2170 1098 2180 1095 Q2190 1092 2200 1095" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            <path d="M2300 1050 Q2320 1040 2340 1045 Q2350 1048 2360 1045 Q2370 1042 2380 1045 Q2390 1048 2400 1045" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            {/* More dust and smears */}
            <circle cx="350" cy="1650" r="0.8" fill="currentColor" opacity="0.4" />
            <circle cx="650" cy="1550" r="0.5" fill="currentColor" opacity="0.5" />
            <circle cx="950" cy="1450" r="0.7" fill="currentColor" opacity="0.35" />
            <circle cx="1250" cy="1350" r="0.9" fill="currentColor" opacity="0.45" />
            <circle cx="1550" cy="1250" r="0.6" fill="currentColor" opacity="0.4" />
            <circle cx="1850" cy="1150" r="0.8" fill="currentColor" opacity="0.3" />
            <circle cx="2150" cy="1050" r="0.5" fill="currentColor" opacity="0.55" />
            <ellipse cx="500" cy="1520" rx="2" ry="0.6" fill="currentColor" opacity="0.25" />
            <ellipse cx="900" cy="1420" rx="1.8" ry="0.5" fill="currentColor" opacity="0.3" />
            <ellipse cx="1300" cy="1320" rx="2.5" ry="0.8" fill="currentColor" opacity="0.2" />
            <ellipse cx="1700" cy="1220" rx="2.2" ry="0.7" fill="currentColor" opacity="0.35" />
            <ellipse cx="2100" cy="1120" rx="1.5" ry="0.4" fill="currentColor" opacity="0.4" />
          </g>

          {/* Foreground mountains - bold and prominent */}
          <g className="text-foreground/35">
            <path d="M0 2500 L20 1500 C140 1300 280 1350 440 1250 S840 1100 1000 1150 C1160 1050 1320 1100 1480 1000 S1880 850 2040 900 C2200 800 2360 850 2520 750 C2500 2500 Z" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M0 2500 L15 1550 C135 1350 275 1400 435 1300 S835 1150 995 1200 C1155 1100 1315 1150 1475 1050 S1875 900 2035 950 C2195 850 2355 900 2465 850 C2500 2500 Z" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
            {/* Prominent fragments */}
            <path d="M100 1400 Q120 1390 140 1395 Q150 1398 160 1395 Q170 1392 180 1395 Q190 1398 200 1395 Q210 1392 220 1395" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M300 1300 Q320 1290 340 1295 Q350 1298 360 1295 Q370 1292 380 1295 Q390 1298 400 1295 Q410 1292 420 1295" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M600 1200 Q620 1190 640 1195 Q650 1198 660 1195 Q670 1192 680 1195 Q690 1198 700 1195 Q710 1192 720 1195" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M900 1150 Q920 1140 940 1145 Q950 1148 960 1145 Q970 1142 980 1145 Q990 1148 1000 1145 Q1010 1142 1020 1145" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M1200 1100 Q1220 1090 1240 1095 Q1250 1098 1260 1095 Q1270 1092 1280 1095 Q1290 1098 1300 1095 Q1310 1092 1320 1095" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M1500 1050 Q1520 1040 1540 1045 Q1550 1048 1560 1045 Q1570 1042 1580 1045 Q1590 1048 1600 1045 Q1610 1042 1620 1045" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
            <path d="M1800 1000 Q1820 990 1840 995 Q1850 998 1860 995 Q1870 992 1880 995 Q1890 998 1900 995 Q1910 992 1920 995" fill="none" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" />
            <path d="M2100 950 Q2120 940 2140 945 Q2150 948 2160 945 Q2170 942 2180 945 Q2190 948 2200 945 Q2210 942 2220 945" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M2400 900 Q2420 890 2440 895 Q2450 898 2460 895 Q2470 892 2480 895" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
            {/* Foreground dust and smears */}
            <circle cx="250" cy="1600" r="1" fill="currentColor" opacity="0.5" />
            <circle cx="550" cy="1500" r="0.8" fill="currentColor" opacity="0.6" />
            <circle cx="850" cy="1400" r="1.2" fill="currentColor" opacity="0.4" />
            <circle cx="1150" cy="1300" r="0.9" fill="currentColor" opacity="0.55" />
            <circle cx="1450" cy="1200" r="1.1" fill="currentColor" opacity="0.45" />
            <circle cx="1750" cy="1100" r="1" fill="currentColor" opacity="0.5" />
            <circle cx="2050" cy="1000" r="0.7" fill="currentColor" opacity="0.65" />
            <circle cx="2350" cy="900" r="0.9" fill="currentColor" opacity="0.4" />
            <ellipse cx="400" cy="1550" rx="3" ry="1" fill="currentColor" opacity="0.35" />
            <ellipse cx="700" cy="1450" rx="2.5" ry="0.8" fill="currentColor" opacity="0.4" />
            <ellipse cx="1000" cy="1350" rx="3.5" ry="1.2" fill="currentColor" opacity="0.3" />
            <ellipse cx="1300" cy="1250" rx="2.8" ry="0.9" fill="currentColor" opacity="0.45" />
            <ellipse cx="1600" cy="1150" rx="3.2" ry="1.1" fill="currentColor" opacity="0.35" />
            <ellipse cx="1900" cy="1050" rx="2.2" ry="0.7" fill="currentColor" opacity="0.5" />
            <ellipse cx="2200" cy="950" rx="4" ry="1.3" fill="currentColor" opacity="0.25" />
          </g>

          {/* Very foreground - bold, prominent charcoal */}
          <g className="text-foreground/45">
            <path d="M0 2500 L5 1300 C125 1100 265 1150 425 1050 S825 900 985 950 C1145 850 1305 900 1465 800 S1865 650 2025 700 C2185 600 2345 650 2455 550 C2500 2500 Z" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M0 2500 L3 1150 C123 950 263 1000 423 900 S823 750 983 800 C1143 700 1303 750 1463 650 S1863 500 2023 550 C2183 450 2343 500 2453 400 C2500 2500 Z" fill="none" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
            {/* Bold, detailed fragments */}
            <path d="M50 1200 Q70 1190 90 1195 Q100 1198 110 1195 Q120 1192 130 1195 Q140 1198 150 1195 Q160 1192 170 1195 Q180 1198 190 1195" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <path d="M250 1100 Q270 1090 290 1095 Q300 1098 310 1095 Q320 1092 330 1095 Q340 1098 350 1095 Q360 1092 370 1095 Q380 1098 390 1095 Q400 1092 410 1095 Q420 1098 430 1095" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M450 1050 Q470 1040 490 1045 Q500 1048 510 1045 Q520 1042 530 1045 Q540 1048 550 1045 Q560 1042 570 1045 Q580 1048 590 1045" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M650 1000 Q670 990 690 995 Q700 998 710 995 Q720 992 730 995 Q740 998 750 995 Q760 992 770 995 Q780 998 790 995" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M850 950 Q870 940 890 945 Q900 948 910 945 Q920 942 930 945 Q940 948 950 945 Q960 942 970 945 Q980 948 990 945" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <path d="M1050 900 Q1070 890 1090 895 Q1100 898 1110 895 Q1120 892 1130 895 Q1140 898 1150 895 Q1160 892 1170 895 Q1180 898 1190 895" fill="none" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" />
            <path d="M1250 850 Q1270 840 1290 845 Q1300 848 1310 845 Q1320 842 1330 845 Q1340 848 1350 845 Q1360 842 1370 845 Q1380 848 1390 845" fill="none" stroke="currentColor" strokeWidth="3.1" strokeLinecap="round" />
            <path d="M1450 800 Q1470 790 1490 795 Q1500 798 1510 795 Q1520 792 1530 795 Q1540 798 1550 795 Q1560 792 1570 795 Q1580 798 1590 795" fill="none" stroke="currentColor" strokeWidth="2.9" strokeLinecap="round" />
            <path d="M1650 750 Q1670 740 1690 745 Q1700 748 1710 745 Q1720 742 1730 745 Q1740 748 1750 745 Q1760 742 1770 745 Q1780 748 1790 745" fill="none" stroke="currentColor" strokeWidth="3.3" strokeLinecap="round" />
            <path d="M1850 700 Q1870 690 1890 695 Q1900 698 1910 695 Q1920 692 1930 695 Q1940 698 1950 695 Q1960 692 1970 695 Q1980 698 1990 695" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M2050 650 Q2070 640 2090 645 Q2100 648 2110 645 Q2120 642 2130 645 Q2140 648 2150 645 Q2160 642 2170 645 Q2180 648 2190 645" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
            <path d="M2250 600 Q2270 590 2290 595 Q2300 598 2310 595 Q2320 592 2330 595 Q2340 598 2350 595 Q2360 592 2370 595 Q2380 598 2390 595" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
            {/* Very foreground dust and smears */}
            <circle cx="150" cy="1400" r="1.5" fill="currentColor" opacity="0.6" />
            <circle cx="450" cy="1300" r="1.2" fill="currentColor" opacity="0.7" />
            <circle cx="750" cy="1200" r="1.4" fill="currentColor" opacity="0.5" />
            <circle cx="1050" cy="1100" r="1.3" fill="currentColor" opacity="0.65" />
            <circle cx="1350" cy="1000" r="1.6" fill="currentColor" opacity="0.55" />
            <circle cx="1650" cy="900" r="1.1" fill="currentColor" opacity="0.6" />
            <circle cx="1950" cy="800" r="1.5" fill="currentColor" opacity="0.45" />
            <circle cx="2250" cy="700" r="1.2" fill="currentColor" opacity="0.7" />
            <circle cx="2450" cy="600" r="1" fill="currentColor" opacity="0.5" />
            <ellipse cx="300" cy="1250" rx="4" ry="1.5" fill="currentColor" opacity="0.4" />
            <ellipse cx="600" cy="1150" rx="3.5" ry="1.2" fill="currentColor" opacity="0.45" />
            <ellipse cx="900" cy="1050" rx="4.5" ry="1.5" fill="currentColor" opacity="0.35" />
            <ellipse cx="1200" cy="950" rx="3.8" ry="1.3" fill="currentColor" opacity="0.5" />
            <ellipse cx="1500" cy="850" rx="4.2" ry="1.4" fill="currentColor" opacity="0.4" />
            <ellipse cx="1800" cy="750" rx="3.2" ry="1.1" fill="currentColor" opacity="0.55" />
            <ellipse cx="2100" cy="650" rx="5" ry="1.8" fill="currentColor" opacity="0.3" />
            <ellipse cx="2400" cy="550" rx="3.5" ry="1.2" fill="currentColor" opacity="0.45" />
          </g>

          {/* Ultra-foreground - dominant charcoal presence */}
          <g className="text-foreground/50">
            <path d="M0 2500 L5 1100 C125 900 265 950 425 850 S825 700 985 750 C1145 650 1305 700 1465 600 S1865 450 2025 500 C2185 400 2345 450 2455 350 C2500 2500 Z" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M0 2500 L3 1150 C123 950 263 1000 423 900 S823 750 983 800 C1143 700 1303 750 1463 650 S1863 500 2023 550 C2183 450 2343 500 2453 400 C2500 2500 Z" fill="none" stroke="currentColor" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
            {/* Dominant, bold fragments */}
            <path d="M25 1000 Q45 990 65 995 Q75 998 85 995 Q95 992 105 995 Q115 998 125 995 Q135 992 145 995 Q155 998 165 995" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M225 900 Q245 890 265 895 Q275 898 285 895 Q295 892 305 895 Q315 898 325 895 Q335 892 345 895 Q355 898 365 895" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <path d="M425 850 Q445 840 465 845 Q475 848 485 845 Q495 842 505 845 Q515 848 525 845 Q535 842 545 845 Q555 848 565 845" fill="none" stroke="currentColor" strokeWidth="3.8" strokeLinecap="round" />
            <path d="M625 800 Q645 790 665 795 Q675 798 685 795 Q695 792 705 795 Q715 798 725 795 Q735 792 745 795 Q755 798 765 795" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M825 750 Q845 740 865 745 Q875 748 885 745 Q895 742 905 745 Q915 748 925 745 Q935 742 945 745 Q955 748 965 745" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" />
            <path d="M1025 700 Q1045 690 1065 695 Q1075 698 1085 695 Q1095 692 1105 695 Q1115 698 1125 695 Q1135 692 1145 695 Q1155 698 1165 695" fill="none" stroke="currentColor" strokeWidth="3.3" strokeLinecap="round" />
            <path d="M1225 650 Q1245 640 1265 645 Q1275 648 1285 645 Q1295 642 1305 645 Q1315 648 1325 645 Q1335 642 1345 645 Q1355 648 1365 645" fill="none" stroke="currentColor" strokeWidth="3.9" strokeLinecap="round" />
            <path d="M1425 600 Q1445 590 1465 595 Q1475 598 1485 595 Q1495 592 1505 595 Q1515 598 1525 595 Q1535 592 1545 595 Q1555 598 1565 595" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
            <path d="M1625 550 Q1645 540 1665 545 Q1675 548 1685 545 Q1695 542 1705 545 Q1715 548 1725 545 Q1735 542 1745 545 Q1755 548 1765 545" fill="none" stroke="currentColor" strokeWidth="3.7" strokeLinecap="round" />
            <path d="M1825 500 Q1845 490 1865 495 Q1875 498 1885 495 Q1895 492 1905 495 Q1915 498 1925 495 Q1935 492 1945 495 Q1955 498 1965 495" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M2025 450 Q2045 440 2065 445 Q2075 448 2085 445 Q2095 442 2105 445 Q2115 448 2125 445 Q2135 442 2145 445 Q2155 448 2165 445" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            <path d="M2225 400 Q2245 390 2265 395 Q2275 398 2285 395 Q2295 392 2305 395 Q2315 398 2325 395 Q2335 392 2345 395 Q2355 398 2365 395" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" />
            <path d="M2425 350 Q2445 340 2465 345 Q2475 348 2485 345" fill="none" stroke="currentColor" strokeWidth="3.8" strokeLinecap="round" />
            {/* Ultra-foreground dust, smears, splashes */}
            <circle cx="100" cy="1200" r="2" fill="currentColor" opacity="0.7" />
            <circle cx="400" cy="1100" r="1.8" fill="currentColor" opacity="0.8" />
            <circle cx="700" cy="1000" r="2.2" fill="currentColor" opacity="0.6" />
            <circle cx="1000" cy="900" r="1.9" fill="currentColor" opacity="0.75" />
            <circle cx="1300" cy="800" r="2.1" fill="currentColor" opacity="0.65" />
            <circle cx="1600" cy="700" r="1.7" fill="currentColor" opacity="0.7" />
            <circle cx="1900" cy="600" r="2.3" fill="currentColor" opacity="0.55" />
            <circle cx="2200" cy="500" r="1.8" fill="currentColor" opacity="0.8" />
            <circle cx="2400" cy="400" r="1.5" fill="currentColor" opacity="0.6" />
            <circle cx="2450" cy="300" r="2" fill="currentColor" opacity="0.7" />
            <ellipse cx="250" cy="1050" rx="5" ry="2" fill="currentColor" opacity="0.5" />
            <ellipse cx="550" cy="950" rx="4.5" ry="1.5" fill="currentColor" opacity="0.55" />
            <ellipse cx="850" cy="850" rx="5.5" ry="2" fill="currentColor" opacity="0.45" />
            <ellipse cx="1150" cy="750" rx="4.8" ry="1.6" fill="currentColor" opacity="0.6" />
            <ellipse cx="1450" cy="650" rx="5.2" ry="1.8" fill="currentColor" opacity="0.5" />
            <ellipse cx="1750" cy="550" rx="4.2" ry="1.4" fill="currentColor" opacity="0.65" />
            <ellipse cx="2050" cy="450" rx="6" ry="2.2" fill="currentColor" opacity="0.4" />
            <ellipse cx="2350" cy="350" rx="4.5" ry="1.5" fill="currentColor" opacity="0.55" />
            <ellipse cx="2480" cy="250" rx="3.8" ry="1.2" fill="currentColor" opacity="0.6" />
            {/* Charcoal splashes - black background reveals */}
            <ellipse cx="300" cy="1000" rx="8" ry="3" fill="background" opacity="0.8" />
            <ellipse cx="600" cy="900" rx="7" ry="2.5" fill="background" opacity="0.7" />
            <ellipse cx="900" cy="800" rx="9" ry="3.5" fill="background" opacity="0.75" />
            <ellipse cx="1200" cy="700" rx="6.5" ry="2" fill="background" opacity="0.65" />
            <ellipse cx="1500" cy="600" rx="8.5" ry="3" fill="background" opacity="0.8" />
            <ellipse cx="1800" cy="500" rx="7.5" ry="2.8" fill="background" opacity="0.7" />
            <ellipse cx="2100" cy="400" rx="10" ry="4" fill="background" opacity="0.6" />
            <ellipse cx="2400" cy="300" rx="6" ry="2" fill="background" opacity="0.75" />
          </g>
        </svg>
      </div>

      {/* Enhanced scrolling charcoal effect - 10 pieces */}
      {charcoalActive && (
        <div className="absolute inset-0 pointer-events-none">
          <svg viewBox="0 0 2500 2500" className="w-full h-full">
            {/* Piece 1 - Long thick fragment */}
            <g className="text-foreground/30 animate-charcoal-fall-1">
              <path d="M1300 0 Q1310 -15 1320 0 Q1330 15 1340 0 Q1350 -10 1360 0" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
              <circle cx="1330" cy="5" r="2" fill="currentColor" className="opacity-70" />
              <circle cx="1355" cy="-3" r="1.2" fill="currentColor" className="opacity-50" />
            </g>

            {/* Piece 2 - Curved fragment */}
            <g className="text-foreground/35 animate-charcoal-fall-2">
              <path d="M900 0 Q910 -12 920 0 Q930 12 940 0 Q950 -8 960 0" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="925" cy="4" r="1.5" fill="currentColor" className="opacity-60" />
            </g>

            {/* Piece 3 - Jagged piece with multiple breaks */}
            <g className="text-foreground/25 animate-charcoal-fall-3">
              <path d="M1700 0 Q1710 -18 1720 0 Q1730 18 1740 0 Q1750 -12 1760 0 Q1770 12 1780 0" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
              <circle cx="1735" cy="8" r="2.5" fill="currentColor" className="opacity-45" />
              <circle cx="1755" cy="2" r="1.8" fill="currentColor" className="opacity-55" />
              <circle cx="1775" cy="-5" r="1" fill="currentColor" className="opacity-65" />
            </g>

            {/* Piece 4 - Small dust cloud */}
            <g className="text-foreground/40 animate-charcoal-fall-4">
              <circle cx="500" cy="0" r="3" fill="currentColor" className="opacity-80" />
              <circle cx="520" cy="-2" r="2" fill="currentColor" className="opacity-60" />
              <circle cx="540" cy="3" r="1.5" fill="currentColor" className="opacity-70" />
            </g>

            {/* Piece 5 - Long thin fragment */}
            <g className="text-foreground/28 animate-charcoal-fall-5">
              <path d="M2000 0 Q2010 -20 2020 0 Q2030 20 2040 0 Q2050 -15 2060 0 Q2070 15 2080 0" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="2025" cy="7" r="1.8" fill="currentColor" className="opacity-50" />
              <circle cx="2045" cy="1" r="1.3" fill="currentColor" className="opacity-60" />
              <circle cx="2065" cy="-4" r="1.1" fill="currentColor" className="opacity-55" />
            </g>

            {/* Piece 6 - Irregular shaped fragment */}
            <g className="text-foreground/32 animate-charcoal-fall-6">
              <path d="M300 0 Q310 -10 320 0 Q330 10 340 0 Q350 -5 360 0 Q370 5 380 0 Q390 -8 400 0" fill="none" stroke="currentColor" strokeWidth="3.8" strokeLinecap="round" />
              <circle cx="350" cy="2" r="1.9" fill="currentColor" className="opacity-65" />
            </g>

            {/* Piece 7 - Cluster of small pieces */}
            <g className="text-foreground/24 animate-charcoal-fall-7">
              <path d="M1100 0 Q1110 -9 1120 0 Q1130 9 1140 0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <circle cx="1130" cy="3" r="1.2" fill="currentColor" className="opacity-40" />
              <circle cx="1150" cy="-1" r="0.8" fill="currentColor" className="opacity-50" />
              <circle cx="1170" cy="4" r="0.6" fill="currentColor" className="opacity-60" />
            </g>

            {/* Piece 8 - Wide flat fragment */}
            <g className="text-foreground/38 animate-charcoal-fall-8">
              <path d="M1500 0 Q1510 -6 1520 0 Q1530 6 1540 0 Q1550 -4 1560 0 Q1570 4 1580 0" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
              <circle cx="1545" cy="1.5" r="2.2" fill="currentColor" className="opacity-75" />
            </g>

            {/* Piece 9 - Curved with multiple breaks */}
            <g className="text-foreground/26 animate-charcoal-fall-9">
              <path d="M600 0 Q610 -14 620 0 Q630 14 640 0 Q650 -10 660 0 Q670 10 680 0 Q690 -12 700 0" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
              <circle cx="650" cy="6" r="1.6" fill="currentColor" className="opacity-45" />
              <circle cx="670" cy="-2" r="1.4" fill="currentColor" className="opacity-55" />
            </g>

            {/* Piece 10 - Small sharp fragment */}
            <g className="text-foreground/33 animate-charcoal-fall-10">
              <path d="M2400 0 Q2410 -7 2420 0 Q2430 7 2440 0" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
              <circle cx="2430" cy="2.5" r="1.3" fill="currentColor" className="opacity-70" />
            </g>
          </svg>
        </div>
      )}

      {/* Enhanced scroll charcoal effect with wind drift */}
      {charcoalActive && (
        <div className="absolute inset-0 pointer-events-none">
          <svg viewBox="0 0 2500 2500" className="w-full h-full">
            {/* Enhanced falling pieces with wind-like horizontal drift */}
            <g className="text-foreground/30 animate-charcoal-fall-enhanced-1">
              <path d="M1250 0 Q1260 -16 1270 0 Q1280 16 1290 0 Q1300 -12 1310 0 Q1320 12 1330 0" fill="none" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" />
              <circle cx="1280" cy="6" r="2.1" fill="currentColor" className="opacity-75" />
              <circle cx="1305" cy="-1" r="1.5" fill="currentColor" className="opacity-60" />
            </g>

            <g className="text-foreground/35 animate-charcoal-fall-enhanced-2">
              <path d="M850 0 Q860 -13 870 0 Q880 13 890 0 Q900 -9 910 0 Q920 9 930 0 Q940 -11 950 0" fill="none" stroke="currentColor" strokeWidth="3.8" strokeLinecap="round" />
              <circle cx="880" cy="4" r="1.8" fill="currentColor" className="opacity-70" />
            </g>

            <g className="text-foreground/28 animate-charcoal-fall-enhanced-3">
              <path d="M1750 0 Q1760 -19 1770 0 Q1780 19 1790 0 Q1800 -14 1810 0 Q1820 14 1830 0 Q1840 -10 1850 0 Q1860 10 1870 0" fill="none" stroke="currentColor" strokeWidth="5.2" strokeLinecap="round" />
              <circle cx="1790" cy="9" r="2.8" fill="currentColor" className="opacity-50" />
              <circle cx="1815" cy="3" r="2" fill="currentColor" className="opacity-65" />
              <circle cx="1835" cy="-4" r="1.2" fill="currentColor" className="opacity-75" />
            </g>

            <g className="text-foreground/42 animate-charcoal-fall-enhanced-4">
              <circle cx="550" cy="0" r="3.5" fill="currentColor" className="opacity-85" />
              <circle cx="575" cy="-3" r="2.5" fill="currentColor" className="opacity-70" />
              <circle cx="600" cy="5" r="2" fill="currentColor" className="opacity-80" />
              <circle cx="625" cy="-1" r="1.5" fill="currentColor" className="opacity-60" />
            </g>

            <g className="text-foreground/26 animate-charcoal-fall-enhanced-5">
              <path d="M2100 0 Q2110 -22 2120 0 Q2130 22 2140 0 Q2150 -17 2160 0 Q2170 17 2180 0 Q2190 -13 2200 0 Q2210 13 2220 0" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              <circle cx="2135" cy="10" r="2.2" fill="currentColor" className="opacity-55" />
              <circle cx="2155" cy="4" r="1.7" fill="currentColor" className="opacity-65" />
              <circle cx="2175" cy="-2" r="1.4" fill="currentColor" className="opacity-70" />
            </g>

            <g className="text-foreground/31 animate-charcoal-fall-enhanced-6">
              <path d="M350 0 Q360 -11 370 0 Q380 11 390 0 Q400 -7 410 0 Q420 7 430 0 Q440 -9 450 0" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="400" cy="3" r="1.9" fill="currentColor" className="opacity-65" />
            </g>

            <g className="text-foreground/24 animate-charcoal-fall-enhanced-7">
              <path d="M1150 0 Q1160 -9 1170 0 Q1180 9 1190 0 Q1200 -6 1210 0 Q1220 6 1230 0 Q1240 -8 1250 0" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="1205" cy="2" r="1.3" fill="currentColor" className="opacity-45" />
              <circle cx="1225" cy="-1" r="1" fill="currentColor" className="opacity-55" />
            </g>

            <g className="text-foreground/39 animate-charcoal-fall-enhanced-8">
              <path d="M1550 0 Q1560 -7 1570 0 Q1580 7 1590 0 Q1600 -5 1610 0 Q1620 5 1630 0 Q1640 -6 1650 0" fill="none" stroke="currentColor" strokeWidth="4.8" strokeLinecap="round" />
              <circle cx="1605" cy="1.8" r="2.4" fill="currentColor" className="opacity-80" />
            </g>

            <g className="text-foreground/29 animate-charcoal-fall-enhanced-9">
              <path d="M650 0 Q660 -15 670 0 Q680 15 690 0 Q700 -11 710 0 Q720 11 730 0 Q740 -13 750 0 Q760 13 770 0" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
              <circle cx="705" cy="6" r="1.7" fill="currentColor" className="opacity-60" />
              <circle cx="725" cy="0" r="1.4" fill="currentColor" className="opacity-70" />
            </g>

            <g className="text-foreground/34 animate-charcoal-fall-enhanced-10">
              <path d="M2350 0 Q2360 -8 2370 0 Q2380 8 2390 0 Q2400 -6 2410 0 Q2420 6 2430 0" fill="none" stroke="currentColor" strokeWidth="3.1" strokeLinecap="round" />
              <circle cx="2385" cy="3" r="1.6" fill="currentColor" className="opacity-75" />
            </g>
          </svg>
        </div>
      )}
    </div>
  )
}

// Mock journal entry data - in production this would come from API
interface JournalEntry {
  id: string
  date: Date
  title: string
  content: string
  grades?: string[]
  location?: string
  mood?: 'great' | 'good' | 'okay' | 'tough'
  insights?: string[]
}

// Rotating journal prompts
const journalPrompts = [
  'What\'s your climbing goal for today?',
  'How did that last project feel?',
  'Any new techniques you discovered?',
  'What\'s your energy level like right now?',
  'What did you eat before climbing today?',
  'How\'s your recovery from last session?',
  'What\'s your mental state on the wall?',
  'Any gear or equipment notes?',
  'How did the weather affect your climbing?',
  'What\'s your warmup routine like today?'
]

// Recommendations for optimal insights
const recommendations = [
  'Include specific grades attempted and completed',
  'Note pre-climb nutrition and timing',
  'Describe physical and mental state',
  'Mention training activities from recent days',
  'Record environmental conditions',
  'Share what contributed to success or challenges',
  'Include rest and recovery information'
]

// Mock data for demonstration
const mockJournalEntries: JournalEntry[] = [
  {
    id: '1',
    date: new Date('2024-10-08T14:30:00'),
    title: 'Morning Session at the Crag',
    content: 'Had an amazing morning session at the local crag. The weather was perfect and I felt strong throughout. Managed to send my project V6 after working it for weeks!',
    grades: ['V4', 'V5', 'V6'],
    location: 'Riverside Crag',
    mood: 'great',
    insights: ['Good warm-up routine paid off', 'Beta discovery on the crux was key']
  },
  {
    id: '2',
    date: new Date('2024-10-07T16:45:00'),
    title: 'Evening Bouldering',
    content: 'Quick evening session after work. Felt a bit tired from the day but still managed some good attempts. Working on that V7 project - getting closer!',
    grades: ['V5', 'V6', 'V7'],
    location: 'Downtown Gym',
    mood: 'okay',
    insights: ['Need better recovery between sessions', 'Finger strength holding up well']
  },
  {
    id: '3',
    date: new Date('2024-10-06T11:15:00'),
    title: 'Long Training Day',
    content: 'Full day of training focusing on technique and endurance. Did campus board work, system board, and some hangboard. Ended with bouldering to practice the moves.',
    grades: ['V3', 'V4'],
    location: 'Home Wall',
    mood: 'good',
    insights: ['Campus board session was particularly productive', 'Need to work on left hand coordination']
  },
  {
    id: '4',
    date: new Date('2024-10-05T09:00:00'),
    title: 'Recovery Session',
    content: 'Light recovery session focusing on easy boulders and technique work. Still feeling the effects of yesterday\'s hard training but managed to work through some movement patterns.',
    grades: ['V2', 'V3'],
    location: 'Local Gym',
    mood: 'okay',
    insights: ['Recovery is important - took it easy today', 'Movement quality was good despite fatigue']
  },
  {
    id: '5',
    date: new Date('2024-10-04T18:30:00'),
    title: 'Hard Training Session',
    content: 'Intense training session pushing limits. Did max effort boulders, hangboard, and some weighted exercises. Definitely feeling the burn but progress was made.',
    grades: ['V5', 'V6', 'V7'],
    location: 'Training Center',
    mood: 'tough',
    insights: ['Pushing limits leads to growth', 'Need to improve recovery strategies']
  }
]

function formatDate(date: Date): string {
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  if (date.toDateString() === today.toDateString()) {
    return 'Today'
  } else if (date.toDateString() === yesterday.toDateString()) {
    return 'Yesterday'
  } else {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric'
    })
  }
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  })
}

function getMoodColor(mood?: string): string {
  switch (mood) {
  case 'great':
    return 'text-green-600 dark:text-green-400'
  case 'good':
    return 'text-blue-600 dark:text-blue-400'
  case 'okay':
    return 'text-yellow-600 dark:text-yellow-400'
  case 'tough':
    return 'text-red-600 dark:text-red-400'
  default:
    return 'text-muted-foreground'
  }
}

function JournalEntryCard({ entry, index }: { entry: JournalEntry; index: number }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-slide-up')
          }
        })
      },
      { threshold: 0.1, rootMargin: '50px' }
    )

    if (cardRef.current) {
      observer.observe(cardRef.current)
    }

    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={cardRef}
      className={cn(
        'mb-6 opacity-0 transition-all duration-500',
        index === 0 && 'mt-8' // Extra top margin for first item
      )}
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <Card className="shadow-apple-md hover:shadow-apple-lg transition-all duration-300 border-border/50 backdrop-blur-sm bg-card/80">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium text-muted-foreground">
                  {formatDate(entry.date)}
                </span>
                <ClockIcon className="h-4 w-4 text-muted-foreground ml-2" />
                <span className="text-sm text-muted-foreground">
                  {formatTime(entry.date)}
                </span>
              </div>
              <CardTitle className="text-lg font-semibold leading-tight">
                {entry.title}
              </CardTitle>
            </div>
            {entry.mood && (
              <div className={cn('text-2xl', getMoodColor(entry.mood))}>
                {entry.mood === 'great' && '😊'}
                {entry.mood === 'good' && '🙂'}
                {entry.mood === 'okay' && '😐'}
                {entry.mood === 'tough' && '😓'}
              </div>
            )}
          </div>
        </CardHeader>

        <CardContent className="pt-0">
          <p className={cn(
            'text-sm leading-relaxed text-muted-foreground mb-4',
            !isExpanded && 'line-clamp-3'
          )}>
            {entry.content}
          </p>

          {entry.content.length > 150 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              className="mb-4 h-8 px-3 text-xs"
            >
              {isExpanded ? 'Show Less' : 'Read More'}
            </Button>
          )}

          <div className="flex flex-wrap items-center gap-3 text-xs">
            {entry.location && (
              <div className="flex items-center gap-1 text-muted-foreground">
                <MountainIcon className="h-3 w-3" />
                <span>{entry.location}</span>
              </div>
            )}

            {entry.grades && entry.grades.length > 0 && (
              <div className="flex items-center gap-1">
                <span className="text-muted-foreground">Grades:</span>
                <div className="flex gap-1">
                  {entry.grades.map((grade, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 bg-secondary text-secondary-foreground rounded font-medium"
                    >
                      {grade}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {entry.insights && entry.insights.length > 0 && (
            <div className="mt-4 pt-4 border-t border-border/50">
              <div className="text-xs text-muted-foreground mb-2">Key Insights:</div>
              <ul className="space-y-1">
                {entry.insights.map((insight, idx) => (
                  <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                    <span className="text-primary mt-1.5 text-xs">•</span>
                    <span>{insight}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default function JournalHistory() {
  const [entries, setEntries] = useState<JournalEntry[]>(mockJournalEntries)
  const [loading, setLoading] = useState(false)
  const [currentPrompt, setCurrentPrompt] = useState(0)
  const [showHistory, setShowHistory] = useState(false)
  const [journalText, setJournalText] = useState('')
  const [optOutSharing, setOptOutSharing] = useState(false)
  const [selectedBackground, setSelectedBackground] = useState('climbing')
  const [charcoalActive, setCharcoalActive] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const promptIntervalRef = useRef<NodeJS.Timeout | null>(null)

  const handleSubmitEntry = useCallback(async () => {
    if (!journalText.trim()) return

    // In a real app, this would submit to the API
    console.log('Submitting journal entry:', {
      text: journalText,
      optOutSharing,
      timestamp: new Date().toISOString()
    })

    // Reset the form
    setJournalText('')
    setOptOutSharing(false)

    // Optionally scroll to history or show success message
    // For now, we'll just log it
  }, [journalText, optOutSharing])

  const loadMoreEntries = useCallback(async () => {
    if (loading) return

    setLoading(true)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))

    // Add more entries (in real app, this would be API call)
    const newEntries: JournalEntry[] = [
      {
        id: '6',
        date: new Date('2024-10-03T13:20:00'),
        title: 'Technique Focus Session',
        content: 'Focused on footwork and balance today. Worked through some fundamental movement patterns that have been giving me trouble. Feeling more confident with heel/toe hooks.',
        grades: ['V3', 'V4'],
        location: 'Training Wall',
        mood: 'good',
        insights: ['Footwork practice is paying off', 'Balance exercises showing improvement']
      }
    ]

    setEntries(prev => [...prev, ...newEntries])
    setLoading(false)
  }, [loading])

  // Load background preference from localStorage
  useEffect(() => {
    const savedBackground = localStorage.getItem('climbing-journal-background')
    if (savedBackground) {
      setSelectedBackground(savedBackground)
    }
  }, [])

  // Rotating prompt effect
  useEffect(() => {
    promptIntervalRef.current = setInterval(() => {
      setCurrentPrompt((prev) => (prev + 1) % journalPrompts.length)
    }, 4000) // Change every 4 seconds

    return () => {
      if (promptIntervalRef.current) {
        clearInterval(promptIntervalRef.current)
      }
    }
  }, [])

  // Scroll detection for showing history and charcoal effects
  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return

      const scrollTop = containerRef.current.scrollTop
      const threshold = 200 // Show history after scrolling 200px
      const charcoalThreshold = 50 // Start charcoal effect after scrolling 50px

      if (scrollTop > threshold && !showHistory) {
        setShowHistory(true)
      } else if (scrollTop <= threshold && showHistory) {
        setShowHistory(false)
      }

      // Activate charcoal falling effect
      if (scrollTop > charcoalThreshold && !charcoalActive) {
        setCharcoalActive(true)
      } else if (scrollTop <= charcoalThreshold && charcoalActive) {
        setCharcoalActive(false)
      }

      // Load more entries when near bottom (only when history is shown)
      if (showHistory) {
        const { scrollHeight, clientHeight } = containerRef.current
        const isNearBottom = scrollTop + clientHeight >= scrollHeight - 200

        if (isNearBottom && !loading) {
          loadMoreEntries()
        }
      }
    }

    const container = containerRef.current
    if (container) {
      container.addEventListener('scroll', handleScroll, { passive: true })
      return () => container.removeEventListener('scroll', handleScroll)
    }
  }, [loadMoreEntries, loading, showHistory, charcoalActive])

  return (
    <div className="flex flex-col h-full">
      {/* Fixed header that becomes "Journal History" when scrolled */}
      <div className={cn(
        'flex items-center justify-between p-6 border-b border-border/50 transition-all duration-500',
        showHistory ? 'bg-background/80 backdrop-blur-xl shadow-apple' : 'bg-transparent'
      )}>
        <div>
          <h1 className={cn(
            'font-bold tracking-tight transition-all duration-500',
            showHistory ? 'text-xl' : 'text-3xl text-center w-full'
          )}>
            {showHistory ? 'Journal History' : 'Journal'}
          </h1>
          {showHistory && (
            <p className="text-muted-foreground mt-1 text-sm">
              Your climbing journey, day by day
            </p>
          )}
        </div>
        {showHistory && (
          <Button className="shadow-apple hover:shadow-apple-md transition-all duration-200">
            <PlusIcon className="h-4 w-4 mr-2" />
            New Entry
          </Button>
        )}
      </div>

      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto"
      >
        {/* Landing Page - Centered Content */}
        {!showHistory && (
          <div className="relative flex flex-col items-center justify-center min-h-[80vh] px-6">
            {selectedBackground === 'climbing' && <CharcoalMountainBackground charcoalActive={charcoalActive} />}
            {selectedBackground === 'mountains' && <CharcoalMountainBackground charcoalActive={charcoalActive} />}
            {/* Centered Journal Title */}
            <div className="text-center mb-12 animate-fade-in">
              <h2 className="text-4xl font-bold mb-2">Welcome to Your Journal</h2>
              <p className="text-muted-foreground text-lg">
                Track your climbing progress and get personalized insights
              </p>
            </div>

            {/* Journal Entry Input Box */}
            <Card className="max-w-2xl w-full mb-8 shadow-apple-lg animate-scale-in">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <SparklesIcon className="h-6 w-6 text-primary" />
                    <span className="text-sm text-muted-foreground">
                      {journalPrompts[currentPrompt]}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setCurrentPrompt((prev) => (prev + 1) % journalPrompts.length)}
                    className="text-xs"
                  >
                    Next idea
                  </Button>
                </div>

                <textarea
                  value={journalText}
                  onChange={(e) => setJournalText(e.target.value)}
                  placeholder="Start writing your climbing session..."
                  className="w-full h-32 p-4 border border-border rounded-lg resize-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200 bg-background text-foreground placeholder-muted-foreground"
                  style={{ minHeight: '120px' }}
                />

                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="opt-out-sharing"
                      checked={optOutSharing}
                      onChange={(e) => setOptOutSharing(e.target.checked)}
                      className="rounded border-border text-primary focus:ring-primary/20"
                    />
                    <label
                      htmlFor="opt-out-sharing"
                      className="text-sm text-muted-foreground cursor-pointer select-none"
                    >
                      Opt out of journal sharing
                    </label>
                  </div>

                  <Button
                    onClick={handleSubmitEntry}
                    disabled={!journalText.trim()}
                    className="shadow-apple hover:shadow-apple-md"
                  >
                    Save Entry
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Recommendations Section */}
            <div className="max-w-2xl w-full animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <h3 className="text-xl font-semibold text-center mb-6">
                For Optimal Recommendations, Include:
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recommendations.map((rec, index) => (
                  <Card key={index} className="shadow-apple hover:shadow-apple-md transition-all duration-200">
                    <CardContent className="p-4">
                      <p className="text-sm text-muted-foreground flex items-start gap-3">
                        <span className="text-primary mt-1.5 text-xs">•</span>
                        <span>{rec}</span>
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Scroll Indicator */}
            <div className="mt-16 text-center animate-bounce">
              <p className="text-muted-foreground text-sm mb-2">Scroll down to view your journal history</p>
              <div className="w-6 h-10 border-2 border-muted-foreground/30 rounded-full mx-auto flex justify-center">
                <div className="w-1 h-3 bg-muted-foreground/50 rounded-full mt-2 animate-pulse"></div>
              </div>
            </div>
          </div>
        )}

        {/* Journal History Section */}
        {showHistory && (
          <div className="px-6 py-8 animate-fade-in">
            <div className="max-w-2xl mx-auto">
              {entries.map((entry, index) => (
                <JournalEntryCard
                  key={entry.id}
                  entry={entry}
                  index={index}
                />
              ))}

              {loading && (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              )}

              <div className="text-center py-8 text-muted-foreground">
                <MountainIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-sm">Scroll to load more entries</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
