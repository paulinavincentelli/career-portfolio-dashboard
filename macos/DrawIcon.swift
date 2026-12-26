import AppKit

let output = CommandLine.arguments[1]
let sizes = [16, 32, 128, 256, 512]
func icon(_ size: Int) -> NSBitmapImageRep {
    let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: size, pixelsHigh: size,
        bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false,
        colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
    let c = NSGraphicsContext.current!.cgContext
    c.scaleBy(x: CGFloat(size)/1024, y: CGFloat(size)/1024)
    let box = NSRect(x: 64, y: 64, width: 896, height: 896)
    let background = NSBezierPath(roundedRect: box, xRadius: 204, yRadius: 204)
    let shadow = NSShadow(); shadow.shadowColor = NSColor.black.withAlphaComponent(0.23)
    shadow.shadowBlurRadius = 25; shadow.shadowOffset = NSSize(width: 0, height: -12)
    NSGraphicsContext.saveGraphicsState(); shadow.set()
    NSColor(calibratedRed: 0.035, green: 0.21, blue: 0.16, alpha: 1).setFill(); background.fill()
    NSGraphicsContext.restoreGraphicsState()
    NSGradient(starting: NSColor(calibratedRed: 0.12, green: 0.48, blue: 0.35, alpha: 1),
        ending: NSColor(calibratedRed: 0.025, green: 0.20, blue: 0.16, alpha: 1))!.draw(in: background, angle: -80)
    NSColor.white.withAlphaComponent(0.16).setStroke()
    let rim = NSBezierPath(roundedRect: box.insetBy(dx: 3, dy: 3), xRadius: 201, yRadius: 201)
    rim.lineWidth = 3; rim.stroke()
    func layer(_ y: CGFloat, _ alpha: CGFloat, _ fill: Bool) {
        let p = NSBezierPath()
        p.move(to: NSPoint(x: 512, y: y+113)); p.line(to: NSPoint(x: 713, y: y+11))
        p.line(to: NSPoint(x: 512, y: y-91)); p.line(to: NSPoint(x: 311, y: y+11)); p.close()
        if fill { NSColor(calibratedRed: 0.77, green: 0.97, blue: 0.85, alpha: alpha).setFill(); p.fill() }
        NSColor.white.withAlphaComponent(alpha).setStroke(); p.lineWidth = 19; p.lineJoinStyle = .round; p.stroke()
    }
    layer(557, 0.42, false); layer(626, 0.72, false); layer(695, 1, true)
    let style = NSMutableParagraphStyle(); style.alignment = .center
    let text = "CPD" as NSString
    text.draw(in: NSRect(x: 170, y: 225, width: 684, height: 222), withAttributes: [
        .font: NSFont.systemFont(ofSize: 185, weight: .bold), .foregroundColor: NSColor.white,
        .paragraphStyle: style, .kern: 4])
    NSGraphicsContext.restoreGraphicsState()
    return rep
}
try FileManager.default.createDirectory(atPath: output, withIntermediateDirectories: true)
for size in sizes {
    for scale in [1,2] {
        let rep=icon(size*scale)
        let file="icon_\(size)x\(size)\(scale==2 ? "@2x" : "").png"
        try rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: output).appendingPathComponent(file))
    }
}
