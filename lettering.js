// Original lettering for the four tab titles. Each drawing uses a 100-unit
// square. The real heading remains selectable and supplies the accessible name.
const glyphs={
  创:`<path d="M0 30Q14 22 23 4Q26 0 33 2Q47 14 60 24L51 36L31 18Q22 32 7 43Z"/>
    <path d="M10 35H49Q54 35 54 40V57Q54 70 43 70H32L29 59H37Q40 59 40 56V48H24V75Q24 80 29 80H40Q44 80 44 72L57 75Q56 94 43 94H23Q10 94 10 81Z"/>
    <path d="M61 13H74V70H61ZM81 3H96V83Q96 97 84 97H66L63 83H77Q81 83 81 78Z"/> `,
  作:`<path d="M0 40Q12 26 20 2L36 5L26 30V97H10V56L5 61ZM28 42Q41 25 45 2L61 4L57 18H97V33H70V43H94V57H70V67H95V81H70V97H54V33H51L40 53Z"/>`,
  中:`<path fill-rule="evenodd" d="M4 22Q4 17 9 17H91Q96 17 96 22V73H4ZM21 32V58H79V32Z"/>
    <path d="M41 2H59V98H41Z"/>`,
  心:`<path d="M11 34L26 38Q23 67 14 82L0 74Q8 57 11 34ZM30 29H47V72Q47 79 53 79H62Q68 79 68 62L83 68Q82 95 65 95H47Q30 95 30 78ZM85 26Q95 47 100 68L84 73Q80 48 71 32Z"/>
    <path class="punch" d="M53 10C41-8 20 11 39 26L52 36Q55 38 58 34C65 26 75 17 71 8Q64-2 53 10Z"/>`,
  模:`<path d="M1 19H12V2H25V19H34V32H25V35L37 51L30 63L25 54V97H12V62L4 77L-1 58L11 32H1Z"/>
    <path d="M35 8H45V2H58V8H75V2H88V8H98V20H88V25H75V20H58V25H45V20H35Z"/>
    <path fill-rule="evenodd" d="M38 27H92Q95 27 95 30V60H38ZM51 34V41H82V34ZM51 46V53H82V46Z"/>
    <path d="M34 64H58V58H73V64H98V76H79Q86 82 100 84L93 98Q76 94 66 82Q55 94 36 98L30 85Q45 83 52 76H34Z"/>`,
  板:`<path d="M1 19H13V2H27V19H37V32H27V36L40 51L32 63L27 55V97H13V60L4 76L0 57L12 32H1Z"/>
    <path d="M41 8Q66 8 89 1L98 14Q78 19 55 21V29H92Q97 29 96 36Q92 59 81 73Q87 80 100 84L92 98Q78 93 71 84Q63 92 51 98L44 86L39 98L27 88Q41 72 41 41ZM44 85Q55 81 62 74Q56 64 53 54Q51 70 44 85ZM54 43V48L65 45L72 62Q76 55 79 43Z" fill-rule="evenodd"/>`,
  库:`<path d="M11 12H96V26H26V44Q26 83 13 98L0 88Q11 71 11 41Z"/>
    <path d="M30 35H44L47 27L63 29L61 35H94V47H55L49 57H61V50H76V57H93V69H76V74H98V87H76V98H61V87H23V74H61V69H33V58L39 47H30Z"/>
    <path class="punch" d="M44 0L63-2L68 12H49Z"/>`,
  我:`<path d="M6 11Q26 9 45 2L51 15L36 20V30H98V44H36V53L51 49L52 63L36 68V84Q36 97 23 97H9L6 83H18Q21 83 21 80V72L4 76L1 61L21 57V44H2V30H21V23L9 25Z"/>
    <path d="M53 2H69Q68 37 73 56L84 44L96 53L79 71Q85 83 87 77L90 67L101 75Q97 99 85 97Q75 96 67 82L45 96L36 84L61 68Q53 43 53 2Z"/>
    <path class="punch" d="M75 10L86 2L99 19L87 27Z"/>`,
  的:`<path fill-rule="evenodd" d="M4 17H16L20 2L36 4L31 17H44Q48 17 48 22V93H4ZM19 31V47H34V31ZM19 61V79H34V61Z"/>
    <path d="M48 32Q57 18 59 2L74 4L71 17H92Q97 17 97 22L95 78Q94 97 78 97H62L58 82H74Q80 82 80 75L81 31H66L59 45Z"/>
    <path class="punch" d="M52 54L65 46L78 65L64 73Z"/>`,
  品:`<path fill-rule="evenodd" d="M17 9Q17 4 22 4H78Q83 4 83 9V46H17ZM32 16V35H68V16ZM3 53H46V95H3ZM17 66V82H32V66ZM53 53H92Q97 53 97 58V95H53ZM67 66V82H83V66Z"/>
    <path class="punch projection" d="M45 21Q45 19 48 20L57 24Q60 25 57 27L48 31Q45 32 45 29Z"/>`
}

// This silhouette and the asymmetrical eyes follow the Xiaoyi tab icon.
const peek=`<g class="peek">
  <path fill="var(--tuft)" d="M-38 1C-41-21-27-33-14-36Q-7-37-12-29C2-35 7-39 5-47C3-54 8-54 13-51C29-43 32-30 30-24Q38-14 36 1Q0-6-38 1Z"/>
  <g class="look">
    <ellipse fill="white" cx="-13" cy="-15" rx="12.8" ry="14.8"/>
    <ellipse fill="white" cx="11" cy="-18" rx="10.8" ry="12.7"/>
    <g fill="#232341"><circle cx="-9" cy="-13" r="7"/><circle cx="14.5" cy="-16" r="5.8"/></g>
  </g>
</g>`

// Each tab keeps the same baseline. The creative page's pencil supplies its
// own underline, while the other marks scale with their lettering.
const endings={
  创作中心:'',
  模板库:`<path fill="#ac9bff" opacity=".67" d="M-319 98Q-260 90-173 96L-181 111Q-277 107-326 114Z"/>`,
  我的作品:`<path d="M-29-7L-22-23M-13 0L4-9" fill="none" stroke="var(--punch)" stroke-width="8" stroke-linecap="round"/>`,
  我的:`<path d="M-47 108Q1 102 32 77C64 52 38 17 20 43C12 18-12 25 3 53Q12 70 42 79" fill="none" stroke="var(--punch)" stroke-width="8" stroke-linecap="round"/>`
}

export function titleArt(title){
  if(!Object.hasOwn(endings,title))return title
  const letters=Array.from(title,(ch,i)=>
    `<g transform="translate(${i*108} ${[3,0,2,-1][i]})">${glyphs[ch]}</g>`).join('')
  const w=title.length*108,viewWidth=w+(title==='我的'?64:24)
  return `<span class="headingText">${title}</span><svg aria-hidden="true" class="titleArt" viewBox="-7 -28 ${viewWidth} 152" height="1.52em" width="${viewWidth/100}em">
    <g transform="translate(${w} 0)">${endings[title]}</g>
    <g transform="translate(11 1) skewX(-7)" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">${letters}</g>
  </svg>`
}

// Original Latin wordmark. The first O frames the play symbol.
export const wordmark=`<span class="headingText">OurStory</span><svg class="titleArt wordmark" aria-hidden="true" viewBox="0 -35 508 149" width="4.97em" height="1.46em">
  <g transform="translate(350 22) scale(.83) rotate(-9)">${peek}</g>
  <g transform="translate(12 0) skewX(-7)" fill="currentColor">
    <path fill-rule="evenodd" d="M1 44Q1 1 43 1Q84 1 84 44Q84 86 43 86Q1 86 1 44ZM32 29V58Q32 63 37 61L61 47Q66 44 61 41L37 26Q32 24 32 29Z"/>
    <path d="M89 23H112V57Q112 66 119 66Q128 66 128 54V23H151V84H129V76Q122 86 109 86Q89 86 89 64Z"/>
    <path d="M157 23H179V34Q185 20 202 22V44Q180 41 180 59V84H157Z"/>
    <path d="M267 12L256 29Q246 21 236 21C228 21 226 27 235 30L247 35C278 46 271 86 233 86Q212 86 198 73L211 55Q223 66 236 66C244 66 246 60 237 57L223 51C193 40 203 1 237 1Q255 1 267 12Z"/>
    <path d="M273 9L296 4V23H309V41H296V57Q296 67 309 64V83Q273 93 273 62V41H266V23H273Z"/>
    <path fill-rule="evenodd" d="M311 53Q311 21 344 21Q377 21 377 53Q377 86 344 86Q311 86 311 53ZM334 53Q334 67 344 67Q354 67 354 53Q354 40 344 40Q334 40 334 53Z"/>
    <path d="M381 23H403V34Q410 20 426 22V44Q404 41 404 59V84H381Z"/>
    <path d="M424 23H449L460 58L471 23H495L471 85Q462 115 423 106L427 87Q446 91 448 81Z"/>
  </g>
</svg>`
