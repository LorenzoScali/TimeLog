import Foundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers

// Draw the existing stopwatch mark at each icon size with the macOS inset.
let folder = URL(fileURLWithPath: CommandLine.arguments[1], isDirectory: true)
let rgb = CGColorSpaceCreateDeviceRGB()
func render(size: Int, url: URL, inset: CGFloat) {
    let c = CGContext(data: nil, width: size, height: size, bitsPerComponent: 8, bytesPerRow: size*4,
                      space: rgb, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
    let side = CGFloat(size)
    c.translateBy(x: side * inset, y: side * (1-inset))
    let scale = side * (1 - 2*inset) / 40
    c.scaleBy(x: scale, y: -scale)
    c.translateBy(x: -1, y: -1)
    let shape = CGPath(roundedRect: CGRect(x: 1, y: 1, width: 40, height: 40),
                       cornerWidth: 9.5, cornerHeight: 9.5, transform: nil)
    c.saveGState()
    c.setShadow(offset: CGSize(width: 0, height: -0.65), blur: 1.4, color: CGColor(gray: 0, alpha: 0.25))
    c.addPath(shape)
    c.setFillColor(CGColor(red: 0.16, green: 0.36, blue: 0.91, alpha: 1))
    c.fillPath()
    c.restoreGState()
    c.addPath(shape)
    c.clip()
    let gradient = CGGradient(colorsSpace: rgb, colors: [
        CGColor(red: 0.41, green: 0.62, blue: 1, alpha: 1),
        CGColor(red: 0.16, green: 0.38, blue: 0.94, alpha: 1)
    ] as CFArray, locations: [0,1])!
    c.drawLinearGradient(gradient, start: .zero, end: CGPoint(x: 32, y: 42),
                         options: [.drawsBeforeStartLocation, .drawsAfterEndLocation])
    c.setStrokeColor(CGColor(gray: 1, alpha: 1))
    c.setFillColor(CGColor(gray: 1, alpha: 1))
    c.setLineCap(.round)
    c.setLineWidth(2.65)
    c.strokeEllipse(in: CGRect(x: 10.7, y: 12.4, width: 20.6, height: 20.6))
    for (x1,y1,x2,y2) in [(18.0,8.5,24.0,8.5),(21,8.5,21,12),(29,15,31,13),(21,22.7,25.1,18.6)] {
        c.move(to: CGPoint(x:x1,y:y1))
        c.addLine(to: CGPoint(x:x2,y:y2))
        c.strokePath()
    }
    c.fillEllipse(in: CGRect(x: 19.2, y: 20.9, width: 3.6, height: 3.6))
    let dest = CGImageDestinationCreateWithURL(url as CFURL, UTType.png.identifier as CFString, 1, nil)!
    CGImageDestinationAddImage(dest, c.makeImage()!, nil)
    precondition(CGImageDestinationFinalize(dest))
}
let set = folder.appendingPathComponent("TimeLog.iconset", isDirectory: true)
try FileManager.default.createDirectory(at: set, withIntermediateDirectories: true)
for base in [16,32,128,256,512] {
    for multiplier in [1,2] {
        let name = "icon_\(base)x\(base)" + (multiplier == 2 ? "@2x" : "") + ".png"
        render(size: base * multiplier, url: set.appendingPathComponent(name), inset: 0.097)
    }
}
for size in [192,512] {
    render(size: size, url: folder.appendingPathComponent("icon-\(size).png"), inset: 0.03)
}

// An ICNS file contains tagged PNG representations. Build it without a GUI session.
func chunk(_ name: String, _ payload: Data) -> Data {
    var length = UInt32(payload.count + 8).bigEndian
    return Data(name.utf8) + withUnsafeBytes(of: &length) { Data($0) } + payload
}
var icons = Data()
for (tag, file) in [("icp4","16x16"), ("ic11","16x16@2x"), ("icp5","32x32"), ("ic12","32x32@2x"),
                    ("ic07","128x128"), ("ic13","128x128@2x"), ("ic08","256x256"), ("ic14","256x256@2x"),
                    ("ic09","512x512"), ("ic10","512x512@2x")] {
    icons.append(chunk(tag, try Data(contentsOf: set.appendingPathComponent("icon_\(file).png"))))
}
try chunk("icns", icons).write(to: folder.appendingPathComponent("TimeLog.icns"))
