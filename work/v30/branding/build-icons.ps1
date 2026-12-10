param([string]$OriginalImage = (Join-Path $PSScriptRoot 'learnsth-original.png'))
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing.Common
$drawingReferences = @([System.Drawing.Bitmap].Assembly.Location, [System.Drawing.Rectangle].Assembly.Location,
  [System.Collections.Generic.Queue[int]].Assembly.Location, [System.Runtime.InteropServices.Marshal].Assembly.Location,
  (Join-Path ([System.IO.Path]::GetDirectoryName([object].Assembly.Location)) 'System.Runtime.dll'))
$drawingReferences += @(Get-ChildItem -LiteralPath ([System.IO.Path]::GetDirectoryName([System.Drawing.Bitmap].Assembly.Location)) -Filter 'System.Private.Windows.*.dll' | ForEach-Object FullName)
$drawingReferences += Join-Path ([System.IO.Path]::GetDirectoryName([object].Assembly.Location)) 'System.Collections.dll'
$drawingReferences = $drawingReferences | Select-Object -Unique
Add-Type -ReferencedAssemblies $drawingReferences -TypeDefinition @'
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;
public static class LearnsthIcons {
  static bool ExteriorWhite(byte[] pixels, int index) {
    int at=index*4, b=pixels[at], g=pixels[at+1], r=pixels[at+2];
    // Traverse existing transparency and neutral edge remnants only. Keep the
    // supplied light-blue artwork; its pale colours are not a white background.
    return pixels[at+3]<=8 || Math.Min(r,Math.Min(g,b))>238 && Math.Max(r,Math.Max(g,b))-Math.Min(r,Math.Min(g,b))<18;
  }
  static Bitmap ReadSource(string file) {
    using(var source=new Bitmap(file)) {
      if(source.Width>4096 || source.Height>4096) throw new Exception("Logo exceeds processing limit");
      var bitmap=new Bitmap(source.Width,source.Height,PixelFormat.Format32bppArgb);
      using(var graphics=Graphics.FromImage(bitmap)) { graphics.CompositingMode=CompositingMode.SourceCopy; graphics.DrawImageUnscaled(source,0,0); }
      return bitmap;
    }
  }
  static void Export(Bitmap master,string file,int size,bool opaque,bool inset) {
    using(var icon=new Bitmap(size,size,PixelFormat.Format32bppArgb))
    using(var graphics=Graphics.FromImage(icon)) {
      graphics.Clear(Color.Transparent);
      if(opaque) using(var brush=new LinearGradientBrush(new Rectangle(0,0,size,size),Color.FromArgb(177,220,246),Color.FromArgb(156,211,243),45f)) graphics.FillRectangle(brush,0,0,size,size);
      graphics.InterpolationMode=InterpolationMode.HighQualityBicubic;
      graphics.PixelOffsetMode=PixelOffsetMode.HighQuality;
      graphics.CompositingQuality=CompositingQuality.HighQuality;
      int margin=inset ? (int)Math.Round(size*.1) : 0;
      graphics.DrawImage(master,new Rectangle(margin,margin,size-margin*2,size-margin*2));
      icon.Save(file,ImageFormat.Png);
    }
  }
  public static void Build(string original,string masterFile,string iconsDirectory) {
    using(var bitmap=ReadSource(original)) {
      int w=bitmap.Width,h=bitmap.Height;
      var area=new Rectangle(0,0,w,h);
      var data=bitmap.LockBits(area,ImageLockMode.ReadWrite,PixelFormat.Format32bppArgb);
      var pixels=new byte[w*h*4];
      for(int y=0;y<h;y++) Marshal.Copy(IntPtr.Add(data.Scan0,y*data.Stride),pixels,y*w*4,w*4);
      var exterior=new bool[w*h]; var queue=new int[w*h]; int head=0,tail=0;
      Action<int> add=index=>{if(!exterior[index] && ExteriorWhite(pixels,index)){exterior[index]=true;queue[tail++]=index;}};
      for(int x=0;x<w;x++){add(x);add((h-1)*w+x);}
      for(int y=0;y<h;y++){add(y*w);add(y*w+w-1);}
      while(head<tail) {
        int index=queue[head++], x=index%w,y=index/w;
        if(x>0)add(index-1);if(x<w-1)add(index+1);if(y>0)add(index-w);if(y<h-1)add(index+w);
      }
      int left=w,right=-1,top=h,bottom=-1;
      for(int i=0;i<exterior.Length;i++) {
        if(exterior[i])pixels[i*4+3]=0;
        else {int x=i%w,y=i/w;left=Math.Min(left,x);right=Math.Max(right,x);top=Math.Min(top,y);bottom=Math.Max(bottom,y);}
      }
      for(int y=0;y<h;y++) Marshal.Copy(pixels,y*w*4,IntPtr.Add(data.Scan0,y*data.Stride),w*4);
      bitmap.UnlockBits(data);
      if(right<left || bottom<top)throw new Exception("No opaque logo found");
      int width=right-left+1,height=bottom-top+1,size=Math.Max(width,height);
      using(var master=new Bitmap(size,size,PixelFormat.Format32bppArgb)) {
        using(var graphics=Graphics.FromImage(master)){graphics.Clear(Color.Transparent);graphics.CompositingMode=CompositingMode.SourceCopy;graphics.DrawImageUnscaled(bitmap,(size-width)/2-left,(size-height)/2-top);}
        master.Save(masterFile,ImageFormat.Png);
        Export(master,System.IO.Path.Combine(iconsDirectory,"favicon-32.png"),32,false,false);
        Export(master,System.IO.Path.Combine(iconsDirectory,"favicon-48.png"),48,false,false);
        Export(master,System.IO.Path.Combine(iconsDirectory,"vokabeln-192.png"),192,false,false);
        Export(master,System.IO.Path.Combine(iconsDirectory,"vokabeln-512.png"),512,false,false);
        Export(master,System.IO.Path.Combine(iconsDirectory,"apple-touch-icon.png"),180,true,false);
        Export(master,System.IO.Path.Combine(iconsDirectory,"vokabeln-maskable-512.png"),512,true,true);
      }
    }
  }
}
'@
$learnsthIconsDirectory = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../assets/icons'))
[LearnsthIcons]::Build($OriginalImage, (Join-Path $PSScriptRoot 'learnsth-logo.png'), $learnsthIconsDirectory)
$learnsthInventoryPath = Join-Path $PSScriptRoot '../assets-manifest.json'
$learnsthInventory = Get-Content -LiteralPath $learnsthInventoryPath -Raw | ConvertFrom-Json
foreach ($entry in $learnsthInventory.files) {
  if ($entry.file.StartsWith('icons/')) {
    $assetPath = Join-Path $PSScriptRoot ('../assets/' + $entry.file)
    $entry.bytes = (Get-Item -LiteralPath $assetPath).Length
    $entry.sha256 = (Get-FileHash -LiteralPath $assetPath -Algorithm SHA256).Hash.ToLowerInvariant()
  }
}
$learnsthManifestPath = Join-Path $PSScriptRoot '../manifest.webmanifest'
$learnsthManifest = Get-Content -LiteralPath $learnsthManifestPath -Raw | ConvertFrom-Json
foreach ($icon in $learnsthManifest.icons) {
  $iconFile = $icon.src.Split('?')[0]
  $entry = $learnsthInventory.files | Where-Object file -EQ $iconFile
  if (!$entry) { throw "Icon source missing: $iconFile" }
  $icon.src = $iconFile + '?v=' + $entry.sha256.Substring(0,12)
}
[System.IO.File]::WriteAllText($learnsthInventoryPath, ($learnsthInventory | ConvertTo-Json -Depth 10) + "`n", [System.Text.UTF8Encoding]::new($false))
[System.IO.File]::WriteAllText($learnsthManifestPath, ($learnsthManifest | ConvertTo-Json -Depth 10) + "`n", [System.Text.UTF8Encoding]::new($false))
Write-Output 'PASS Original logo cropped; six PNG variants exported with transparent or platform-safe edges.'
