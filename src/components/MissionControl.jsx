import "./MissionControl.css";

export default function MissionControl() {

  return (
    <button
      type="button"
      className="mc-launch"
      onClick={() => {
        window.location.assign("/mission-control/");
      }}
      aria-label="Enter Mission Control spacecraft"
    >
      ◉ MISSION CONTROL
    </button>
  );
}
