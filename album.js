const byId = id => document.getElementById(id);
const tune = new Audio("assets/cajita.wav");
tune.loop = true;
tune.volume = 0.45;
let musicChosen = false;
function musicState() {
  byId("music").textContent = tune.paused ? "♫  Música" : "Ⅱ  Pausar música";
  byId("music").setAttribute("aria-pressed", String(!tune.paused));
}
tune.addEventListener("play", musicState);
tune.addEventListener("pause", musicState);
byId("music").onclick = () => {
  musicChosen = true;
  if (tune.paused) tune.play().catch(musicState);
  else tune.pause();
};

let beats = 0;
function burst() {
  const rect = byId("heart").getBoundingClientRect();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const count = reduced ? 3 : 6 + beats * 4;
  for (let i = 0; i < count; i++) {
    const heart = document.createElement("span");
    heart.className = "particle";
    heart.setAttribute("aria-hidden", "true");
    heart.textContent = i % 3 === 0 ? "♡" : "♥";
    const angle = (i + Math.random()) * 2 * Math.PI / count;
    const distance = reduced ? 18 : (36 + beats * 13) * (.55 + Math.random() * .65);
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance;
    Object.assign(heart.style, {
      left: rect.left + rect.width / 2 - 7 + "px", top: rect.top + rect.height / 2 - 7 + "px",
      color: ["#ae5279","#a27cb2","#df839d"][i % 3], fontSize: 12 + Math.random() * (7 + beats) + "px"
    });
    document.body.append(heart);
    heart.animate([{transform:"scale(.4)"},{opacity:1,offset:.55},{transform:"translate("+x+"px,"+y+"px) scale(1.1)",opacity:0}], {duration:reduced ? 220 : 650 + beats * 30,easing:"ease-out",fill:"forwards"}).onfinish = () => heart.remove();
  }
}
byId("heart").onclick = () => {
  if (beats >= 8) return;
  if (!beats && !musicChosen) tune.play().catch(musicState);
  beats++;
  burst();
  byId("progress").value = beats;
  byId("beats").textContent = beats + " de 8 latidos";
  byId("phrase").textContent = album.phrases[beats];
  if (beats === 8) setTimeout(() => {
    byId("cover").hidden = true;
    byId("gallery").hidden = false;
    window.scrollTo(0,0);
    byId("albumTitle").focus({preventScroll:true});
  }, 850);
};

let current = 0;
const starts = album.chapters.map((_, i) => Math.floor(i * album.photos / album.chapters.length));
const selector = byId("chapters");
album.chapters.forEach(([roman,title], i) => selector.add(new Option(roman + " · " + title, i)));
const photoPath = i => "photos/" + String(i).padStart(3,"0") + ".jpg";
function show(index) {
  current = Math.max(0, Math.min(index, album.photos - 1));
  const chapter = starts.findLastIndex(start => current >= start);
  const [roman,title,description] = album.chapters[chapter];
  selector.value = chapter;
  byId("roman").textContent = roman;
  byId("chapterTitle").textContent = title;
  byId("description").textContent = description;
  const photo = byId("photo");
  photo.src = photoPath(current);
  photo.alt = current === 0 ? "Ili con su ramo de flores" : current === album.photos-1 ? "Los perritos con sus gorritos de Navidad" : "Recuerdo de " + title;
  byId("caption").textContent = current === 0 ? "El día que todo comenzó a tener más luz contigo ♥" : album.notes[(current-1) % album.notes.length];
  byId("prev").disabled = current === 0;
  byId("next").disabled = current === album.photos - 1;
  if (current + 1 < album.photos) new Image().src = photoPath(current + 1);
}
selector.onchange = () => show(starts[Number(selector.value)]);
byId("next").onclick = () => show(current + 1);
byId("prev").onclick = () => show(current - 1);
const frame = document.querySelector("figure");
let touch;
frame.addEventListener("touchstart", e => {touch = e.touches[0];}, {passive:true});
frame.addEventListener("touchend", e => {
  if (!touch) return;
  const dx = e.changedTouches[0].clientX - touch.clientX;
  const dy = e.changedTouches[0].clientY - touch.clientY;
  if (Math.abs(dx)>38 && Math.abs(dx)>Math.abs(dy)) show(current + (dx<0 ? 1 : -1));
  touch = null;
}, {passive:true});
document.addEventListener("keydown", e => {
  if (byId("gallery").hidden || e.target.tagName === "SELECT") return;
  if (e.key === "ArrowRight") show(current+1);
  if (e.key === "ArrowLeft") show(current-1);
});
byId("letterHeading").textContent = album.heading;
byId("letterBody").textContent = album.letter;
byId("signature").textContent = album.sign;
byId("close").onclick = () => {byId("letter").open = false; document.querySelector("summary").focus();};
show(0);
