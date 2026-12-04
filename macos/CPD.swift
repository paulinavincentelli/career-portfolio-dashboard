import AppKit
import Foundation

final class CPDDelegate: NSObject, NSApplicationDelegate {
    let dashboard = URL(string: "http://127.0.0.1:58325/#overview")!
    let label = "local.career-portfolio-dashboard"
    var opening = false
    func applicationDidFinishLaunching(_ notification: Notification) {
        let menu = NSMenu()
        let appItem=NSMenuItem(); menu.addItem(appItem)
        let appMenu=NSMenu(); appItem.submenu=appMenu
        let openItem=NSMenuItem(title: "Open Career Portfolio Dashboard", action: #selector(openDashboard), keyEquivalent: "o")
        openItem.target=self; appMenu.addItem(openItem)
        appMenu.addItem(.separator())
        appMenu.addItem(NSMenuItem(title: "Quit CPD", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q"))
        NSApplication.shared.mainMenu=menu
        openDashboard()
    }
    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool {
        openDashboard(); return true
    }
    @objc func openDashboard() {
        if opening { return }; opening=true
        probe(attempt: 0)
    }
    func probe(attempt: Int) {
        var request=URLRequest(url: URL(string:"http://127.0.0.1:58325/api/status")!)
        request.timeoutInterval=2
        URLSession.shared.dataTask(with: request) { data, response, _ in
            let healthy=(response as? HTTPURLResponse)?.statusCode == 200 && data.flatMap {
                try? JSONSerialization.jsonObject(with: $0) as? [String:Any]
            }?["connected"] is Bool
            DispatchQueue.main.async {
                if healthy {
                    self.opening=false; NSWorkspace.shared.open(self.dashboard); return
                }
                if attempt==0 { self.wakeService() }
                if attempt<12 {
                    DispatchQueue.main.asyncAfter(deadline:.now()+0.5) { self.probe(attempt:attempt+1) }
                } else {
                    self.opening=false
                    NSApplication.shared.activate(ignoringOtherApps:true)
                    let alert=NSAlert(); alert.messageText="CPD could not reach the local dashboard"
                    alert.informativeText="Run Install-CPD.command in your Career Portfolio Dashboard folder to install or repair the background service. The dashboard stays on your Mac."
                    alert.addButton(withTitle:"OK"); alert.runModal()
                }
            }
        }.resume()
    }
    func wakeService() {
        let domain="gui/\(getuid())"
        let agent=FileManager.default.homeDirectoryForCurrentUser.appendingPathComponent("Library/LaunchAgents/\(label).plist")
        if !FileManager.default.fileExists(atPath:agent.path) { return }
        // Bootstrap only when missing; an existing service is simply started.
        let check=Process(); check.executableURL=URL(fileURLWithPath:"/bin/launchctl")
        check.arguments=["print",domain+"/"+label]; check.standardOutput=FileHandle.nullDevice; check.standardError=FileHandle.nullDevice
        do {
            try check.run(); check.waitUntilExit()
            if check.terminationStatus != 0 {
                let load=Process(); load.executableURL=check.executableURL
                load.arguments=["bootstrap",domain,agent.path]; load.standardOutput=FileHandle.nullDevice; load.standardError=FileHandle.nullDevice
                try load.run(); load.waitUntilExit()
            }
            let start=Process(); start.executableURL=check.executableURL
            start.arguments=["kickstart",domain+"/"+label]; start.standardOutput=FileHandle.nullDevice; start.standardError=FileHandle.nullDevice
            try start.run()
        } catch { /* The subsequent health checks surface an actionable error. */ }
    }
}
let app=NSApplication.shared
let delegate=CPDDelegate()
app.delegate=delegate
app.setActivationPolicy(.regular)
app.run()
