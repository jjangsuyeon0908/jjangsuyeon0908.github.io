// Project a folded strip onto the viewport, shading each pleat across its width.
function createRibbon(canvas) {
  const ctx = canvas.getContext('2d');
  let w,h;
  function resize(){
    const ratio = Math.min(1.6,devicePixelRatio);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w*ratio;
    canvas.height = h*ratio;
    ctx.setTransform(ratio,0,0,ratio,0,0);
  }
  function draw(progress){
    ctx.clearRect(0,0,w,h);
    const narrow = w/h < 1;
    const width = (narrow ? .38 : .19)*w*(1+progress*.45);
    const angle = t => t*(narrow ? 8 : 6) + progress*2.3 - .55;
    function edge(t,side){
      const a = angle(t);
      const center = w*((narrow ? .5 : .78-.36*t)+.1*Math.sin(a));
      return [center+side*width*Math.cos(a),h*t+side*width*.52*Math.sin(a)];
    }
    for(let j=-30;j<130;j++){
      const t=j/100;
      const [x,y]=edge(t,-1),[u,v]=edge(t,1);
      const [X,Y]=edge(t+.0105,-1),[U,V]=edge(t+.0105,1);
      const g=ctx.createLinearGradient(x,y,u,v);
      for(let k=0;k<=6;k++){
        const light=Math.pow(Math.abs(Math.sin(angle(t)+k*.35)),9);
        const c=Math.round(12+light*92+(j%2===0 ? 7 : 0));
        g.addColorStop(k/6,'rgb('+[c,c,c]+')');
      }
      ctx.fillStyle=g;
      ctx.beginPath();
      ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.lineTo(U,V);ctx.lineTo(X,Y);
      ctx.closePath();ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,.14)';
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
    }
  }
  resize();
  return {resize,draw};
}
