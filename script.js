const totalPages=6;let page=1;let zoom=1;
const thumbs=document.getElementById('thumbs');
for(let i=1;i<=totalPages;i++){const t=document.createElement('div');t.className='thumb';t.innerHTML=`PAGE ${i}<div><div class="mini-title">మన వార్త</div><div class="mini-lines"></div></div>`;t.onclick=()=>go(i);thumbs.appendChild(t)}
function go(n){page=Math.max(1,Math.min(totalPages,n));document.getElementById('pageNo').textContent=page;document.getElementById('currentBadge').textContent=page;document.getElementById('paperSheet').style.transform=`scale(${zoom})`}
function firstPage(){go(1)} function lastPage(){go(totalPages)} function nextPage(){go(page+1)} function prevPage(){go(page-1)}
function zoomIn(){zoom=Math.min(1.35,zoom+.1);document.getElementById('paperSheet').style.transform=`scale(${zoom})`}
function zoomOut(){zoom=Math.max(.65,zoom-.1);document.getElementById('paperSheet').style.transform=`scale(${zoom})`}
function cropDemo(){alert('Crop tool demo — real versionలో selected news/page crop చేసి Social Media News Cutగా export చేయవచ్చు.')}
function archiveDemo(){alert('Archive demo — real versionలో ఈ edition archiveలో save అవుతుంది.')}
go(1)
