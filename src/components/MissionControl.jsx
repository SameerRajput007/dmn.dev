import "./MissionControl.css";

export default function MissionControl() {
  return (
    <button
      type="button"
      className="mc-launch"
      aria-label="Enter Mission Control spacecraft"
      onClick={() => {
        try {
          sessionStorage.setItem("dmn-entered", "1");
          sessionStorage.setItem("dmn-returning", "1");
          sessionStorage.setItem(
            "dmn-portfolio-scroll",
            String(window.scrollY)
          );
        } catch { /* Continue when browser storage is unavailable. */ }

        window.location.assign("/mission-control/");
      }}
    >
      ◉ MISSION CONTROL
    </button>
  );
}
