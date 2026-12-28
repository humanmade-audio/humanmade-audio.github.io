window.HMA_MAGIC={flp:new Array(0x46,0x4C,0x68,0x64),als:new Array(0x1F,0x8B),mid:new Array(0x4D,0x54,0x68,0x64),midi:new Array(0x4D,0x54,0x68,0x64),wav:new Array(0x52,0x49,0x46,0x46),jpg:new Array(0xFF,0xD8,0xFF),jpeg:new Array(0xFF,0xD8,0xFF),png:new Array(0x89,0x50,0x4E,0x47),pdf:new Array(0x25,0x50,0x44,0x46)};
window.hmaCheckMagic=function(u8,ext){var sig=window.HMA_MAGIC[ext];if(!sig)return true;if(!u8||u8.length<sig.length)return false;for(var i=0;i<sig.length;i++){if(u8[i]!==sig[i])return false;}return true;};
window.hmaCheckExif=function(u8){var lim=Math.min(u8.length,65536);for(var i=0;i<lim-4;i++){if(u8[i]===0x45&&u8[i+1]===0x78&&u8[i+2]===0x69&&u8[i+3]===0x66)return true;}return false;};
window.hmaInspectZipNative=async function(arrayBuf){
  var view=new DataView(arrayBuf),u8Full=new Uint8Array(arrayBuf),offset=0,files=new Array();
  while(offset+30<=u8Full.length){
    if(view.getUint32(offset,true)!==0x04034b50)break;
    var method=view.getUint16(offset+8,true),dosTime=view.getUint16(offset+10,true),dosDate=view.getUint16(offset+12,true),compSize=view.getUint32(offset+18,true),uncompSize=view.getUint32(offset+22,true),nameLen=view.getUint16(offset+26,true),extraLen=view.getUint16(offset+28,true);
    var rawName=new TextDecoder('utf-8',{fatal:false}).decode(u8Full.subarray(offset+30,offset+30+nameLen)),dataStart=offset+30+nameLen+extraLen,dataEnd=dataStart+compSize;
    if(dataEnd>u8Full.length)break;
    if(!rawName.endsWith('/')&&rawName.indexOf('__MACOSX')===-1){
      var ts=new Date(((dosDate>>9)&0x7f)+1980,((dosDate>>5)&0x0f)-1,dosDate&0x1f,(dosTime>>11)&0x1f,(dosTime>>5)&0x3f,(dosTime&0x1f)*2).getTime(),slice=u8Full.subarray(dataStart,dataEnd),headerBytes=null;
      if(method===0)headerBytes=slice.subarray(0,Math.min(slice.length,65536));
      else if(method===8&&typeof DecompressionStream!=='undefined'&&compSize>0){
        try{
          var ds=new DecompressionStream('deflate-raw'),writer=ds.writable.getWriter();writer.write(slice);writer.close();
          var reader=ds.readable.getReader(),chunks=new Array(),totalRead=0;
          while(totalRead<65536){var res=await reader.read();if(res.done)break;chunks.push(res.value);totalRead+=res.value.length;}
          try{reader.cancel();}catch(e){}
          var merged=new Uint8Array(totalRead),pos=0;for(var c=0;c<chunks.length;c++){merged.set(chunks[c],pos);pos+=chunks[c].length;}headerBytes=merged;
        }catch(e){headerBytes=new Uint8Array(0);}
      }
      files.push({name:rawName.split('/').pop(),size:uncompSize,timestamp:ts,header:headerBytes});
    }
    offset=dataEnd;
  }
  return files;
};
function hmaBuildRoles(){
  var dz=document.getElementById('hma-dropzone');
  if(!dz){setTimeout(hmaBuildRoles,300);return;}
  if(document.getElementById('hma-role-box'))return;
  var hints={
    '1. Автор песни (Музыка + Слова · Полный пакет .zip)':'🎵 Соберите в .zip проект DAW (.flp, .als, .logicx), мастер-трек, текст (.txt/.pdf) и фото рукописи / диктофонную напевку.',
    '2. Автор музыки / композитор: Проект DAW + Стем-архив':'🎹 Обязателен файл проекта DAW (.flp, .als, .logicx, .rpp, .mid) или .zip архив с ним.',
    '3. Автор стихов / поэт: Текст + фото рукописи / начитка (.zip)':'✍️ Упакуйте в .zip текст (.txt/.pdf), фото рукописи с камеры телефона (EXIF) или диктофонную напевку.',
    '4. Битмейкер: Бит + проект DAW / MIDI (.zip)':'🎛️ Упакуйте в .zip проект бита (.flp, .als, .mpc), MIDI-партии, стемы и мастер-файл.'
  };
  var wrap=document.createElement('div');wrap.id='hma-role-box';wrap.style.cssText='margin-bottom:16px;text-align:left;';
  var lbl=document.createElement('div');lbl.style.cssText='font-size:11.5px;font-weight:800;letter-spacing:0.8px;text-transform:uppercase;color:#fbbf24;margin-bottom:8px;line-height:1.35;';lbl.textContent='ШАГ 1 · ВЫБЕРИТЕ ВАШУ РОЛЬ (СТРОГИЙ АУДИТ ИСХОДНИКОВ):';
  var sel=document.createElement('select');sel.id='hma-role-select';sel.style.cssText='width:100%;padding:12px 14px;background:#0f172a;color:#f8fafc;border:1.5px solid #f59e0b;border-radius:10px;font-size:14px;font-weight:600;cursor:pointer;';
  Object.keys(hints).forEach(function(role){var opt=document.createElement('option');opt.value=role;opt.textContent=role;sel.appendChild(opt);});
  var hintBox=document.createElement('div');hintBox.style.cssText='margin-top:10px;padding:11px 14px;background:#162033;border-left:3.5px solid #f59e0b;border-radius:6px;font-size:12.5px;color:#e2e8f0;line-height:1.45;';hintBox.textContent=hints[sel.value];
  sel.addEventListener('change',function(){hintBox.textContent=hints[sel.value];});
  wrap.appendChild(lbl);wrap.appendChild(sel);wrap.appendChild(hintBox);dz.parentNode.insertBefore(wrap,dz);
}
hmaBuildRoles();
document.addEventListener('change',function(e){
  if(e.target&&e.target.id==='verify-file-input'){
    var vf=e.target.files.item(0);if(!vf)return;
    var vOut=document.getElementById('verify-result');if(vOut){vOut.style.display='block';vOut.textContent='⏳ Вычисляем SHA-256 отпечаток...';}
    var r=new FileReader();
    r.onload=function(ev){
      crypto.subtle.digest('SHA-256',ev.target.result).then(function(b){
        var hex=Array.from(new Uint8Array(b)).map(function(x){return x.toString(16).padStart(2,'0');}).join('');
        var certH=document.getElementById('cert-hash'),targetH=certH?certH.textContent.trim():'';
        if(vOut){
          vOut.innerHTML='';
          var d1=document.createElement('div');d1.style.cssText='font-family:monospace;font-size:12px;word-break:break-all;margin-bottom:8px;color:#cbd5e1;';d1.textContent='SHA-256 файла: '+hex;
          var d2=document.createElement('div');d2.style.cssText='font-weight:700;margin-bottom:8px;color:'+(targetH&&hex===targetH?'#34d399;':'#fbbf24;');d2.textContent=(targetH&&hex===targetH)?'✅ СОВПАДАЕТ с текущим сертификатом!':'ℹ️ Отпечаток вычислен. Сверьте с сертификатом или проверьте блок Bitcoin:';
          var link=document.createElement('a');link.href='https://opentimestamps.'+'org';link.target='_blank';link.style.cssText='display:inline-block;color:#34d399;text-decoration:underline;font-weight:700;font-size:13px;';link.textContent='↗ Проверить .ots квитанцию в блокчейне на OpenTimestamps.org';
          vOut.appendChild(d1);vOut.appendChild(d2);vOut.appendChild(link);
        }
      });
    };
    r.readAsArrayBuffer(vf);
  }
});
