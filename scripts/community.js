window.AOW = window.AOW || {};

const socialChannels = {
  ru: [
    { title: "ВКонтакте", label: "vk.com/aow3rts", url: "https://vk.com/aow3rts", image: "source materials/logos/vk-communication-internet-network-chat-interaction_128x128.webp", className: "social-vk" },
    { title: "Telegram", label: "t.me/aow3ru", url: "https://t.me/aow3ru", image: "source materials/logos/telegram-communication-chat-interaction-network-connection_128x128.webp", className: "social-tg" },
    { title: "YouTube", label: "@aow3rtsru", url: "https://www.youtube.com/@aow3rtsru", image: "source materials/logos/youtube-player-multimedia-video-communication-interaction_128x128.webp", className: "social-yt" },
    { title: "RuTube", label: "rutube.ru/channel/42069629", url: "https://rutube.ru/channel/42069629/", image: "source materials/logos/Icon_RUTUBE_dark_color.svg", className: "social-rt" }
  ],
  en: [
    { title: "Telegram", label: "t.me/aow3ru", url: "https://t.me/aow3ru", image: "source materials/logos/telegram-communication-chat-interaction-network-connection_128x128.webp", className: "social-tg" },
    { title: "Discord", label: "discord.gg/artofwar3", url: "https://discord.gg/artofwar3", image: "source materials/logos/discord-communication-interaction-message-network_128x128.webp" },
    { title: "WhatsApp", label: "Community channel", url: "https://www.whatsapp.com/channel/0029VaZwc6S42DcY3tPcu33h", image: "source materials/logos/whatsapp-communication-message-interaction-network_128x128.webp", className: "social-wa" },
    { title: "YouTube", label: "@AOW3RTS", url: "https://www.youtube.com/@AOW3RTS", image: "source materials/logos/youtube-player-multimedia-video-communication-interaction_128x128.webp", className: "social-yt" },
    { title: "Twitch", label: "twitch.tv/aow3rts", url: "https://www.twitch.tv/aow3rts", image: "source materials/logos/twitch-network-communication-interaction-connection_128x128.webp" },
    { title: "Instagram", label: "@aow3rts", url: "https://www.instagram.com/aow3rts/", image: "source materials/logos/instagram-social-media-network-communication-interaction-connection_128x128.webp" },
    { title: "X", label: "@Art_of_War_3", url: "https://x.com/Art_of_War_3", image: "source materials/logos/x_logo_PNG17-2881190257.webp" },
    { title: "Reddit", label: "r/ArtOfWar3", url: "https://www.reddit.com/r/ArtOfWar3/", image: "source materials/logos/reddit-social-media-communication-network-internet-connection_128x128.webp" }
  ]
};

const socialGrid = document.querySelector("#social-channels");
if (socialGrid) {
  (socialChannels[AOW.language] || socialChannels.ru).forEach((channel) => {
    const link = document.createElement("a");
    link.className = `social-card${channel.className ? ` ${channel.className}` : ""}`;
    link.href = channel.url;
    link.target = "_blank";
    link.rel = "noreferrer";
    const icon = document.createElement("span");
    icon.className = "social-icon";
    const image = document.createElement("img");
    image.src = channel.image;
    image.alt = "";
    icon.append(image);
    const title = document.createElement("strong");
    title.textContent = channel.title;
    const label = document.createElement("small");
    label.textContent = channel.label;
    link.append(icon, title, label);
    socialGrid.append(link);
  });
}

const englishPartners = [
  ["c/HARartofwar3", "HAR art of war 3", "uP-Jeutjnj3CjbvMbDJgk3SBbQcV6i3j6_vAOi1Qs2GXxqXvh6zAAL6Br6Zh81gyBindRWqjd2w"],
  ["user/TheUchay19/videos", "Rip Amor", "ytc/AIdro_lHaH7O7lP8L18Q8GJRyG-w4lW-WI_F9tNrS5JqHXgQQrY"],
  ["channel/UCPRk49ahBR9enGs8rW9sXxg", "IPANG JR", "voE6BH1hSA2PcI02Y5pEwaTORN4cLaU2oxD10YVweUsGkFgDwd86cA2nYaYuGh1IoTkGxMbH"],
  ["@y-the-red-kingdom-05", "Y THE RED KINGDOM", "SsP2tGdjeZ1VhtuoxCFIDy7h9eyFTGr9Xc8cKPk2ETwXCo2pJEMMx-ISG9w8K3P2bnvLbuK4mQ"],
  ["@Cocotonaow", "Cocoton", "kzO_SPJZ0MqYyPildUsJwtkmJdZrkY-nwcECFSbjt0eEgVKmRcIOhoqCbC8IIbEcdZBPV2gkQQ"],
  ["@Energy_gamingYT", "E N E R G Y AOW3", "8Ujf9ooeDj5L3BJUvrYPyPNJOrW_0k50uvB9fznGquVGwj9K6HVH1bCPDFDSblxjUWHfUtMj"],
  ["@nightsoul55", "Nightsoul", "A5QIl-28b_buGVq-MudhC91DZpLRMb0W5njSdAwh51uctUm984tOTFRdh9Nq1DJHfmhJOxlt"],
  ["channel/UCY3Jh0RygXicQ-w0q8cl_0A", "VHF.Thunder-Clan", "C2kAqydlo-BJbDL7lpg1W-UYv6r-bq11kTWFLmHmtkMen0Ui94I-KFdE9YbxGQxarSBZKBjBkg"],
  ["@Aow3.JAGUAR_IR/videos", "Aow3.JAGUAR_IR", "O7nEIk22N4rNay7DIbkn1GtDeSi7pSCJIl6SJgT4832ZY8X-fQNVPMzv0RYscoklTCca1-Ga"],
  ["@luna_aow3", "aow3_luna freyah", "jpanQSVLQkx6NXt4PTK6HtnfSH2I2WXzjHLsK8TcJqYdXDKgD7Hb9Bn3HqHkZQ_aXrWNE1-L"],
  ["@eng.mahmoud.aow3", "Eng. Mahmoud Aow3", "hpv_hDOW5FdnPxL3w9rMEw9OVWrDNdcOu0UhsivFdm0T5tmTdY6_AQyTbk2JZ9tEccb4DgJt"],
  ["@DragonMasterAow3", "Dragon Master Aow3", "O_Yc_fDxNzWjVOWFigVD5WGJDpaCJfve6xTdNeEko8xaikITUvfoSRNWaqExDyZgvOMTlixe"],
  ["@beast_armaggedon_aow3", "BEAST ARMAGEDDON (AOW3)", "UVALzvYTESDNFkKp0iUulJOcg-uRpM8S6c2sDrkJw4aPYO85Nmzb6tXJasyVd8AScVsivvmJl2Q"],
  ["@ZOOMZOOM-ht5nd", "ZOOMZOOM1999 art of war 3", "peMxWuy6v1qOBEs7IcSBjfa3UUa_zTl0osvtu5mQ8doynpZD2ZpFYaTpqMnBrSVN5nhOd7BWcA"],
  ["@demonmexica", "DemonMexica", "dHhkyKjZwCIxvp2qGrKW4Zstu2hdGJxG3VpqVCFFZBAPT0zaH2KgoEYRdPQ5rnL2My9apRnk"],
  ["@MY.HEROS.ARENT.MAX.aow3", "MY HEROS ARENT MAX | AOW3", "j_RtayUebQjl2ePW7HIHXObFDqOkt734Rv5z1DPFj6QRqMEKq0NiQIxu2NChPem-HypXwQEMWw"],
  ["@bangladesharmyaow3", "Bangladesh Army. AoW 3", "0WKiNSy6MeDq68yIdpO-CzC3R3SGt4OkNgAhWIWuZIw3dBrqhjCGIK_SZrgzBLUeFJmTpykh8aA"],
  ["@taptapboi", "TaptapBoi", "iFA_3BPBdnHDyZAliaQeofyiyomTwetmxJxt64ZnDqyiMzwlx92UGm_MOGuPLvANSGhNHJwV1zs"],
  ["@SKY_ACE_AOW3", "SKY_ACE AOW 3", "A7JrLnBXH8fx_CYNjQJjXUXYCE_lFiVgUg0_6z5M5rPECpZQQnvJ_qaXcf3jp0bi0mG63pvHmA"],
  ["@attaurr-aow3", "AttaUrR AOW3 blue and red", "BrvgUEeBVJJbN_6kCSF7zv8J3mAPy73lLSG1JEac07-g63L1dld0W02gKONtckkDdvclXzAH"],
  ["@jesusramirez2274", "Art of war 3", "88bVHsjcuFG0f5DnPkQx0DN-yFymOWuc9ngVAls6vuzOeNwdPGBih1JERKB3yc2KhfOJt04S_Q"],
  ["@expertaow3", "EXPERT AOW3", "qd9vJ3PZQim2850ygxKrjckbeGH1uDOvMCR9XNZY-IH3RvF087d__wiZ3S2C93MPB3v8-4pKnNE"],
];

const russianPartners = [
  ["rincks", "РИНКС art of war 3", "9ES3OGB6kbatfuOMV7xxluljfr3IB0tO28ysRx8AnTEcK5XUUcRd-AyvOir706ZTC8igLZOqtg"],
  ["gennadiyartofwar3851", "GENNADIY Art of War 3", "ZL_sKawdyw1vrd1HxMe4S6_Zn4AgKSWvYV4RYfa21fRThsNJKGFs6vU0dTHub_UansL2XaN8Ww"],
  ["STeeLGRiPSG/videos", "STeeL GRiP", "ytc/AIdro_li48xdGNQLtoeSU5fHUFeVDUtQmoM42ddS--ZpVu6qbQ"],
  ["masterskoy", "Masterskoy AOW3", "C-yfuYK5-OkLDK9go8bT96PiiDVVrmftL6-0ZSrif-JUcwjJSDnR6BPjQPjeD07tbESvOlOr"],
  ["GANGSTA_ART_OF_WAR_3", "GANGSTA Art of War 3", "WmnjaF00zRbDfwRSBEtMRzqxNR_slH3-FKrY9NF9bQxsMIFpQArNopTApB3QHJkl4yify_fnRg"],
  ["vertekc_top", "vertekc top", "s2EVXCOn9JuHrZ3ITIOIphbDjiXqhTHLB47ngTPa2ofSh-0Ao_uMOi-tzINiHrx7_mi7QWrv"],
  ["borzaow3", "BORZ AOW3", "njJUYaIXS233BcCY9mEegOs0LLaDA9r1DrTKWMO4bCx6KdAgTWK11jtrAuN7SwVlzVPxYbWjxQ"],
  ["blackpirat12", "KONTORA AOW", "xVR_3RKatYS_vsRNvb4uZN00WtmWgafjjXKC4lXcNkIHm7XJ2lRZEu9xFyXV8oKq0hqJxHZ4768"],
  ["legendsaow3", "Exclusive 7 Art of War 3", "So37HcwYAGyM1gtTH5ReX3aa5VFrODnpkd0eFFSzVbTAj6vYnMh62HrZz0_Xd4k3BGDPGgdi"],
  ["%D0%9B%D0%AE%D0%A2%D0%98%D0%9A_%D0%9A", "ЛЮТИК_АОВ3", "Q5GKr9u4ySjqg9YvWKafJnlLZdq9L9l2SntCyKjK7xILkS5j0EBX9aedI2LX4FVO8UqezsA7"],
  ["psycho_aow3", "PSYCHO AOW3", "oeA_x6J8KcjbNrvlU22jSsBm4wd3cTx-QlNo4Jcy1R--xF9LnQAF8KgBuNsg_Q2cz6_3eiHYrQ"],
  ["aset-kaz", "ASET-KAZ 🇰🇿", "uKs7Ddc-PIpAZwUJRT0Pt9jKwZR_o8qlyTIV5CxDGeGjd7SjMrrxlwbly1JCYf0gqsfKzb8WE48"],
  ["lust_warrior", "_The-Last-Warrior_(AOW-3)", "zA7FSsoZraVXmYt6mY_Hl4hnPydU_nWYW9-Pja4btY1f39xPX1wbqyaB4RxAB7ZiesePal-Pbg"],
  ["hypuk_aow3", "H y p u k.", "VSbJJKna0YXGnlMNTM5GaUebH1yx8BnMyjKYLdBFQkPYbpzHbOtdp26RavLMZQBlAYV4vDUv"],
  ["Mongol1954", "Mongol1954 AOW 3", "szAeZaNgR31-mpM-p9i-5-tezAPf3JYeW-RtuM8553KPwgKDCrtDhBzvoyFr7MDllaQ0uJmEYw"],
  ["iamdynamitez", "Dynam1tezz", "g62gxtcte_P17SoqOZ2ZC3U4mz9kN0D26_-d4ehehcdqqnGyod22kpUZAVYnCwsmFIvGTA78XKQ"],
  ["analitik95", "NG_AnaLiTik 95", "ymjKPNn54g3yAKC8Gih6dbuKFGmJJNd7TzF9cUhUcb5tbRzl5rcPHKTS95t-kJ03zx1wQdYQ"],
  ["miksonchikaow3", "Miksonchik AOW3", "XKR5UbfJyi7su2w-R6r3hSWjW0kSRMhnT3x3iVFc7PP9NrTPYK4BGwiaPZetph8elfH64FHQyg"],
  ["aminaow3", "AMIN AOW3", "ehcreNjKUahBJXiADB14PcuSeCaH4QzLqkPj5jy8lvyQKwhwVG2M4n1FGVWV4H7LPdwadKi5Jg"],
  ["Erich-AOW3", "Erich-AOW3-YT", "l1ytZlIIWOgM12rfj7nUuyAx_KwIeZNjQJo6-AVgW3ooCF3SH7UyrsLfPQsF5LdjcoYBv6qD-g"],
  ["MarikBigaow3", "Aow3 MarikBig", "22395MDvFB42_iGzNK7rblz2QCojWreIOjRWCq3-VyyISLFjC-pGRlHX8HYmBsZcXNucVj9z"],
  ["RENDI_AOW3", "RENDI_AOW3", "EB19HpXTtt-adTXwKN6jKv8rsmUxrI-B6PWcmYuibYbA5ETADN7jzee8rScgKzFBE67DszwgCaY"],
  ["Kinezul", "Kinezul Art of War 3", "DiGyzQdYa58sOEb-b4-e_UIt6lhpa3eGi_6Ep9zGuM7uPhHTOMvKKEktBct7-euTnMjcttCbCg"],
  ["DankeDirArtofwar3", "Danke Dir Art of war 3", "ytc/AIdro_lcgW6a1-C5mHuDp6svdnlQ6AvyQl6lyR4DkgG2XqKTJ_U"],
];

const partnerChannels = document.querySelector("#partner-channels");
if (partnerChannels) {
  const russian = AOW.language === "ru";
  const partners = russian ? russianPartners : englishPartners;
  partners.forEach(([channel, name, avatar]) => {
    const link = document.createElement("a");
    link.className = "partner-card";
    link.href = `https://www.youtube.com/${russian ? "@" : ""}${channel}`;
    link.target = "_blank";
    link.rel = "noreferrer";
    const image = document.createElement("img");
    image.className = "partner-avatar";
    image.src = `https://yt3.googleusercontent.com/${avatar}=s160-c-k-c0x00ffffff-no-rj`;
    image.alt = "";
    image.loading = "lazy";
    const title = document.createElement("strong");
    title.textContent = name;
    link.append(image, title);
    partnerChannels.append(link);
  });
}

const artworkFiles = [
  "Union_stores_standart.jpg",
  "promo_wolverine_final.jpg",
  "Promo_salamander_final.jpg",
  "Promo_psion_final.jpg",
  "Promo_beholder_polishing.jpg",
  "Promo_atlant_polishing_alt_m.jpg",
  "Inapp_atlant_vs_bizon_16x9.jpg",
  "event_workshop_standart.jpg",
  "event_UFO_standart.jpg",
  "event_NY25_standart.jpg",
  "event_memeBD_standart.jpg",
  "event_joker_2024.jpg",
  "event_cybertour_standart.jpg",
  "event_blackfriday_standart_notext.jpg",
  "event_9year_standart.jpg",
  "Energy_flags_BD26_standart.jpg",
  "Conf_rise_standart.jpg",
  "caribbean_standart.jpg",
  "black_friday_25_standart.jpg",
  "Beholder_x_Wasp_stores_standart.jpg"
];

const artCarousel = document.querySelector("#art-carousel");
if (artCarousel) {
  artworkFiles.forEach((file) => {
    const card = document.createElement("figure");
    card.className = "media-card";
    const image = document.createElement("img");
    image.src = `source materials/images/art/${file}`;
    image.alt = file.replace(/[_-]+/g, " ").replace(/\.[^.]+$/, "");
    image.loading = "lazy";
    card.append(image);
    artCarousel.append(card);
  });
}

document.querySelectorAll(".social-grid, .media-grid").forEach((carousel) => {
  const frame = document.createElement("div");
  frame.className = "carousel-frame";
  carousel.before(frame);
  frame.append(carousel);
  const previous = document.createElement("button");
  previous.className = "carousel-arrow previous";
  previous.type = "button";
  previous.setAttribute("aria-label", "Previous items");
  previous.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>';
  const next = document.createElement("button");
  next.className = "carousel-arrow next";
  next.type = "button";
  next.setAttribute("aria-label", "Next items");
  next.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>';
  const update = () => {
    previous.disabled = carousel.scrollLeft <= 1;
    next.disabled = carousel.scrollLeft + carousel.clientWidth >= carousel.scrollWidth - 1;
  };
  previous.addEventListener("click", () => carousel.scrollBy({ left: -carousel.clientWidth * 0.8, behavior: "smooth" }));
  next.addEventListener("click", () => carousel.scrollBy({ left: carousel.clientWidth * 0.8, behavior: "smooth" }));
  carousel.addEventListener("scroll", update, { passive: true });
  if (window.ResizeObserver) new ResizeObserver(update).observe(carousel);
  frame.append(previous, next);
  update();
});
