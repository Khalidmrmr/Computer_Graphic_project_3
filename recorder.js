// Record the real WebGL canvas with title and explanatory captions.
// MediaRecorder and captureStream are feature-detected; ordinary viewing never needs them.
export function setupRecorder({canvas,setLevel,camera,draw,setPlaying,setAuto}) {
  if(!new URLSearchParams(location.search).has('record'))return;
  const button=document.createElement('button');button.textContent='Record guided demo';
  document.querySelector('.toolbar').append(button);
  const status=document.createElement('p');status.setAttribute('role','status');button.after(status);
  if(!canvas.captureStream||!window.MediaRecorder){button.disabled=true;button.title='Recording is unavailable in this browser.';return;}
  button.onclick=async()=>{
    button.disabled=true;status.textContent='Recording a 108-second tour. Keep this tab visible.';
    const out=document.createElement('canvas');out.width=1280;out.height=960;const ctx=out.getContext('2d');
    const stream=out.captureStream(30),chunks=[];
    const mime=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));
    let audio,ac;
    try {audio=new Audio('media/narration.wav');ac=new AudioContext();const source=ac.createMediaElementSource(audio),dest=ac.createMediaStreamDestination();source.connect(dest);dest.stream.getAudioTracks().forEach(t=>stream.addTrack(t));await audio.play();}catch{status.textContent='Recording without audio; narration transcript is included in the guide.';}
    const recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:3500000});recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
    let frameId,start=performance.now(),previous=-1;
    const captions=[['01 / THE OBJECT','A closed (2,3) knot • 22,400 triangles • UV texture blending'],['02 / LIGHT LAB','Ambient + directional + point light • Blinn–Phong highlights'],['03 / CONTOUR','World-space sine bands animated by time'],['03 / IRIDESCENT','View-dependent color • periodic UV offset removes the join'],['03 / WIREFRAME','Barycentric vertex attributes reveal triangle edges'],['04 / PERFORMANCE','48-second loop: Dawn → Pulse → Spectrum → Afterglow']];
    function frame(){const t=(performance.now()-start)/1000,phase=t<12?0:t<24?1:t<36?2:t<48?3:t<60?4:5;
      if(phase!==previous){setLevel(phase<2?phase:phase===5?3:2);camera.reset();setAuto(true);if(phase>=2&&phase<5)document.getElementById('effect').value=String(phase-1);previous=phase;}
      if(phase===0)document.getElementById('blend').value=String((Math.sin(t*.5)+1)/2);
      if(phase===1){document.getElementById('angle').value=String((t-12)*30);document.getElementById('shine').value=String(8+(t-12)*20);}
      if(phase===5)setPlaying(true);
      draw(0);ctx.fillStyle='#ece4df';ctx.fillRect(0,0,1280,960);ctx.fillStyle='#703d32';ctx.font='bold 34px Arial';ctx.fillText('PRISM: Knot Light Show',44,51);ctx.font='21px Arial';ctx.fillText('Rehman Khalid • Computer Graphics Project 3',44,85);
      ctx.drawImage(canvas,40,112,1200,744);ctx.font='bold 25px Arial';ctx.fillText(captions[phase][0],44,898);ctx.font='20px Arial';ctx.fillText(captions[phase][1],44,930);
      if(t<108)frameId=requestAnimationFrame(frame);else recorder.stop();
    }
    recorder.onstop=async()=>{cancelAnimationFrame(frameId);stream.getTracks().forEach(t=>t.stop());audio?.pause();await ac?.close();const blob=new Blob(chunks,{type:mime});
      if(location.hostname==='127.0.0.1'||location.hostname==='localhost'){try{const r=await fetch('/__recording',{method:'POST',body:blob});if(r.ok){status.textContent='Demo saved to media/demo.webm.';button.disabled=false;return;}}catch{}}
      const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='PRISM-demo.webm';link.textContent='Download recorded demo';status.replaceChildren(link);button.disabled=false;
    };
    recorder.start(1000);frame();
  };
}
