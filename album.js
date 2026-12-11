const byId = id => document.getElementById(id);
const tune = new Audio("assets/cajita.wav");
tune.loop = true;
tune.volume = 0.45;
function updateMusic() {
  byId("music").textContent = tune.paused ? "♫ Música apagada" : "♫ Música activada";
  byId("music").setAttribute("aria-pressed", String(!tune.paused));
}
tune.addEventListener("play", updateMusic);
tune.addEventListener("pause", updateMusic);
byId("music").onclick = () => {
  if (tune.paused) tune.play().catch(updateMusic);
  else tune.pause();
};
let beats = 0;
function burst() {
  const rect = byId("heart").getBoundingClientRect();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const count = reduced ? 3 : 14 + beats * 5;
  for (let i = 0; i < count; i++) {
    const heart = document.createElement("span");
    heart.className = "particle";
    heart.setAttribute("aria-hidden", "true");
    heart.textContent = i % 3 === 0 ? "♡" : "♥";
    const angle = (i + Math.random()) * 2 * Math.PI / count;
    const distance = reduced ? 18 : Math.min(390, innerWidth * .48 + beats * 15) * (.42 + Math.random() * .68);
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance;
    Object.assign(heart.style, {
      left: rect.left + rect.width / 2 - 7 + "px", top: rect.top + rect.height / 2 - 7 + "px",
      color: ["#ae5279","#a27cb2","#df839d"][i % 3], fontSize: 20 + Math.random() * (18 + beats * 2) + "px"
    });
    document.body.append(heart);
    heart.animate([{transform:"scale(.4)"},{opacity:1,offset:.55},{transform:"translate("+x+"px,"+y+"px) scale(1.1)",opacity:0}], {duration:reduced ? 220 : 850 + beats * 52,easing:"ease-out",fill:"forwards"}).onfinish = () => heart.remove();
  }
}
byId("heart").onclick = () => {
  if (beats >= 8) return;

  beats++;
  navigator.vibrate?.([18 + beats * 3, 45, 12 + beats * 2]);
  burst();
  byId("progress").value = beats;
  byId("beats").textContent = beats + " de 8 latidos";
  byId("phrase").textContent = album.phrases[beats];
  if (beats === 8) setTimeout(() => {
    byId("cover").hidden = true;
    byId("gallery").hidden = false;
    window.scrollTo(0,0);
    byId("albumTitle").focus({preventScroll:true});
  }, 1250);
};

let current = 0;
const starts = album.chapters.map((_, i) => Math.floor(i * album.photos / album.chapters.length));
const chapterNav = byId("chapters");
album.chapters.forEach(([roman,title], i) => {
  const button = document.createElement("button");
  const label = document.createElement("small");
  label.textContent = roman;
  button.append(label, title);
  button.onclick = () => {
    show(starts[i]);
    if (!byId("wall").hidden) byId("wall-" + i).scrollIntoView({block:"start"});
  };
  chapterNav.append(button);
});
const photoPath = i => "photos/" + String(i).padStart(3,"0") + ".jpg";
function show(index) {
  current = Math.max(0, Math.min(index, album.photos - 1));
  const chapter = starts.findLastIndex(start => current >= start);
  const [roman,title,description] = album.chapters[chapter];
  Array.from(chapterNav.children).forEach((button,i) => button.setAttribute("aria-pressed",String(i === chapter)));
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
function buildWall() {
  album.chapters.forEach(([roman,title],chapter) => {
    const section = document.createElement("section");
    section.id = "wall-" + chapter;
    const heading = document.createElement("h3");
    heading.textContent = roman + " · " + title;
    const grid = document.createElement("div");
    grid.className = "prints";
    for (let i = starts[chapter]; i < (starts[chapter + 1] ?? album.photos); i++) {
      const print = document.createElement("button");
      const image = new Image();
      image.loading = "lazy";
      image.src = photoPath(i);
      image.alt = i === 0 ? "Ili con su ramo" : i === album.photos - 1 ? "Los perritos de Navidad" : album.notes[(i-1) % album.notes.length];
      print.append(image);
      print.onclick = () => {
        const enlarged = byId("enlargedPhoto");
        enlarged.src = image.src;
        enlarged.alt = image.alt;
        print.focus({preventScroll:true});
        byId("wallPhoto").showModal();
      };
      grid.append(print);
    }
    section.append(heading,grid);
    byId("wall").append(section);
  });
}
byId("wallPhoto").onclick = event => {
  if (event.target === byId("wallPhoto")) byId("wallPhoto").close();
};
function setView(wall) {
  if (wall && !byId("wall").children.length) buildWall();
  byId("wall").hidden = !wall;
  byId("carousel").hidden = wall;
  byId("carouselView").setAttribute("aria-pressed", String(!wall));
  byId("wallView").setAttribute("aria-pressed", String(wall));
}
byId("carouselView").onclick = () => setView(false);
byId("wallView").onclick = () => setView(true);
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
  if (byId("gallery").hidden || byId("carousel").hidden) return;
  if (e.key === "ArrowRight") show(current+1);
  if (e.key === "ArrowLeft") show(current-1);
});
byId("letterHeading").textContent = album.heading;
byId("letterBody").textContent = album.letter;
byId("signature").textContent = album.sign;
byId("close").onclick = () => {byId("letter").open = false; document.querySelector("summary").focus();};
show(0);
const foil = byId("foil");
const ink = foil.getContext("2d", {willReadFrequently:true});
let revealing = false;
async function revealDate() {
  if (revealing) return;
  revealing = true;
  const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1200;
  await foil.animate([{opacity:1},{opacity:0}], {duration, easing:"ease-in-out", fill:"forwards"}).finished;
  foil.hidden = true;
  byId("scratchHint").textContent = "Para ti, mi amor.";
  byId("revealDate").style.visibility = "hidden";
  byId("invitation").removeAttribute("aria-hidden");
  byId("invitation").tabIndex = -1;
  byId("invitation").focus({preventScroll:true});
  foil.closest(".ticket").classList.add("opened");
}
byId("revealDate").onclick = revealDate;
if (ink) {
  const wash = ink.createLinearGradient(0,0,640,240);
  wash.addColorStop(0,"#9c7398");
  wash.addColorStop(.48,"#dab6cc");
  wash.addColorStop(1,"#a782a4");
  ink.fillStyle = wash;
  ink.fillRect(0,0,640,240);
  ink.fillStyle = "#fff5ed";
  ink.textAlign = "center";
  for (let y = 25; y < 240; y += 48) {
    for (let x = 24; x < 640; x += 58) {
      ink.font = "18px Georgia";
      ink.fillText("✧", x + (y % 96 === 25 ? 20 : 0), y);
    }
  }
  ink.globalCompositeOperation = "destination-out";
  ink.lineWidth = 44;
  ink.lineCap = "round";
  let previous;
  let pointer;
  function scratch(event) {
    const rect = foil.getBoundingClientRect();
    const x = (event.clientX - rect.left) * foil.width / rect.width;
    const y = (event.clientY - rect.top) * foil.height / rect.height;
    ink.beginPath();
    ink.moveTo(previous?.x ?? x-.1, previous?.y ?? y);
    ink.lineTo(x,y);
    ink.stroke();
    previous = {x,y};
    const pixels = ink.getImageData(0,0,foil.width,foil.height).data;
    let cleared = 0;
    for (let row=10; row<foil.height; row+=20) {
      for (let col=10; col<foil.width; col+=20) {
        if (pixels[(row*foil.width+col)*4+3] < 128) cleared++;
      }
    }
    if (cleared / 384 >= .85) revealDate();
  }
  foil.onpointerdown = event => {
    if (!event.isPrimary) return;
    pointer = event.pointerId;
    previous = null;
    foil.setPointerCapture(pointer);
    scratch(event);
  };
  foil.onpointermove = event => {
    if (!revealing && pointer === event.pointerId) scratch(event);
  };
  foil.onlostpointercapture = () => {pointer = null;previous = null;};
}
function tickForever() {
  const now = new Date();
  const remaining = 86399 - now.getHours()*3600 - now.getMinutes()*60 - now.getSeconds();
  const digits = value => String(value).padStart(2,"0");
  byId("hours").textContent = digits(Math.floor(remaining/3600));
  byId("minutes").textContent = digits(Math.floor(remaining/60)%60);
  byId("seconds").textContent = digits(remaining%60);
}
tickForever();
setInterval(tickForever,1000);
