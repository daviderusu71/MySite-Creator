const frame = document.getElementById("siteFrame");

let selectedElement = null;
let selectedSection = null;


// ================= INIT IFRAME =================
frame.onload = () => {
    const doc = frame.contentDocument;

    doc.open();
    doc.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {
                    margin:0;
                    font-family:Arial;
                    transition: background 0.3s;
                }

                section{
                    position:relative;
                }

                [contenteditable="true"]{
                    outline:2px dashed transparent;
                    cursor:text;
                }

                [contenteditable="true"]:focus{
                    outline:2px dashed #3b82f6;
                    background:rgba(255,255,255,0.15);
                }

                img{
                    max-width:100%;
                }
            </style>
        </head>
        <body>
        </body>
        </html>
    `);
    doc.close();

    // LOAD PROJECT
    const saved = localStorage.getItem("myWebsite");
    if(saved){
        doc.body.innerHTML = saved;
        enableImageEditing(doc);
        enableForm(doc);
        enableTextSelection(doc);
        enableDragSort(doc);
    }
};

frame.src = "about:blank";


// ================= HEADER =================
document.getElementById("addHeader").onclick = () => {

    const doc = frame.contentDocument;
    const header = createDraggableSection(doc);

    header.innerHTML = `
        <div style="
            background:linear-gradient(120deg,#3b82f6,#06b6d4);
            color:white;
            padding:80px;
            text-align:center;
        ">
            <h1 contenteditable="true">Site-ul Meu</h1>
            <p contenteditable="true">Click aici și scrie ceva...</p>
        </div>
    `;

    doc.body.appendChild(header);
};


// ================= ABOUT =================
document.getElementById("addAbout").onclick = () => {

    const doc = frame.contentDocument;
    const about = createDraggableSection(doc);

    about.innerHTML = `
        <div style="padding:60px 20px; max-width:900px; margin:auto; text-align:center;">
            <h2 contenteditable="true">Despre Noi</h2>
            <p contenteditable="true" style="margin-top:20px; line-height:1.6">
                Scrie aici prezentarea ta.
            </p>
        </div>
    `;

    doc.body.appendChild(about);
};


// ================= GALLERY =================
document.getElementById("addGallery").onclick = () => {

    const doc = frame.contentDocument;
    const gallery = createDraggableSection(doc);

    gallery.innerHTML = `
        <div style="padding:60px 20px; text-align:center">
            <h2 contenteditable="true">Galerie</h2>

            <div style="
                display:grid;
                grid-template-columns:repeat(auto-fit,minmax(200px,1fr));
                gap:15px;
                margin-top:30px;
                max-width:1000px;
                margin:auto;
            ">
                <img src="https://picsum.photos/300?1">
                <img src="https://picsum.photos/300?2">
                <img src="https://picsum.photos/300?3">
                <img src="https://picsum.photos/300?4">
            </div>
        </div>
    `;

    doc.body.appendChild(gallery);
    enableImageEditing(doc);
};


// ================= CONTACT =================
document.getElementById("addContact").onclick = () => {

    const doc = frame.contentDocument;
    const contact = createDraggableSection(doc);

    contact.innerHTML = `
        <div style="padding:60px 20px; max-width:600px; margin:auto; text-align:center;">
            <h2 contenteditable="true">Contact</h2>

            <form class="contact-form" style="margin-top:30px; display:flex; flex-direction:column; gap:15px">
                <input type="text" placeholder="Numele tău" required style="padding:12px">
                <input type="email" placeholder="Email" required style="padding:12px">
                <textarea placeholder="Mesajul tău" required style="padding:12px; height:120px"></textarea>
                <button type="submit" style="padding:12px;background:#2563eb;color:white;border:none;cursor:pointer">Trimite</button>
                <p class="form-msg" style="display:none;color:green">Mesaj trimis ✔</p>
            </form>
        </div>
    `;

    doc.body.appendChild(contact);
    enableForm(doc);
};


// ================= COLOR SITE =================
document.getElementById("colorPicker").oninput = e => {
    frame.contentDocument.body.style.background = e.target.value;
};


// ================= SAVE =================
document.getElementById("saveSite").onclick = () => {
    localStorage.setItem("myWebsite", frame.contentDocument.body.innerHTML);
    alert("Proiect salvat!");
};


// ================= DOWNLOAD =================
document.querySelector(".download").onclick = () => {

    const html = `
<!DOCTYPE html>
<html lang="ro">
<head>
<meta charset="UTF-8">
<title>Site creat</title>
<style>
body{font-family:Arial;margin:0;}
img{max-width:100%;}
</style>
</head>
<body>
${frame.contentDocument.body.innerHTML}
</body>
</html>
`;

    const blob = new Blob([html], { type: "text/html" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "site.html";
    a.click();
};


// ================= TEXT SELECTION =================
function enableTextSelection(doc){
    doc.addEventListener("click", e => {
        if(e.target.hasAttribute("contenteditable")) selectedElement = e.target;
    });
}


// ================= IMAGE EDIT =================
function enableImageEditing(doc){
    doc.querySelectorAll("img").forEach(img=>{
        img.style.cursor="pointer";
        img.onclick=()=>{
            const url=prompt("Link imagine:");
            if(url) img.src=url;
        };
    });
}


// ================= FORM =================
function enableForm(doc){
    doc.querySelectorAll(".contact-form").forEach(form=>{
        form.addEventListener("submit",e=>{
            e.preventDefault();
            form.querySelector(".form-msg").style.display="block";
            form.reset();
        });
    });
}


// ================= DRAG =================
function createDraggableSection(doc){
    const section=doc.createElement("section");
    section.draggable=true;
    section.addEventListener("click",()=>selectedSection=section);
    section.addEventListener("dragstart",()=>section.classList.add("dragging"));
    section.addEventListener("dragend",()=>section.classList.remove("dragging"));
    enableDragSort(doc);
    return section;
}

function enableDragSort(doc){
    doc.body.addEventListener("dragover",e=>{
        e.preventDefault();
        const dragging=doc.querySelector(".dragging");
        const after=getDragAfterElement(doc,e.clientY);
        if(after==null) doc.body.appendChild(dragging);
        else doc.body.insertBefore(dragging,after);
    });
}

function getDragAfterElement(doc,y){
    const els=[...doc.querySelectorAll("section:not(.dragging)")];
    return els.reduce((closest,child)=>{
        const box=child.getBoundingClientRect();
        const offset=y-box.top-box.height/2;
        if(offset<0&&offset>closest.offset) return{offset,element:child};
        else return closest;
    },{offset:Number.NEGATIVE_INFINITY}).element;
}


// ================= TYPOGRAPHY =================
document.getElementById("fontSize").oninput=e=>{
    if(selectedElement) selectedElement.style.fontSize=e.target.value+"px";
};

document.getElementById("fontFamily").onchange=e=>{
    if(selectedElement) selectedElement.style.fontFamily=e.target.value;
};

document.getElementById("textColor").oninput=e=>{
    if(selectedElement) selectedElement.style.color=e.target.value;
};

document.getElementById("boldBtn").onclick=()=>{
    if(selectedElement)
        selectedElement.style.fontWeight=
            selectedElement.style.fontWeight==="bold"?"normal":"bold";
};

document.getElementById("leftBtn").onclick=()=>{ if(selectedElement) selectedElement.style.textAlign="left"; };
document.getElementById("centerBtn").onclick=()=>{ if(selectedElement) selectedElement.style.textAlign="center"; };
document.getElementById("rightBtn").onclick=()=>{ if(selectedElement) selectedElement.style.textAlign="right"; };


// ================= SECTION BACKGROUND =================
document.getElementById("applyBg").onclick=()=>{
    if(!selectedSection) return alert("Selectează o secțiune");
    const url=document.getElementById("bgImage").value;
    selectedSection.style.backgroundImage=`url(${url})`;
    selectedSection.style.backgroundSize="cover";
    selectedSection.style.backgroundPosition="center";
    selectedSection.style.padding="80px 20px";
};
