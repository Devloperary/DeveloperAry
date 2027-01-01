export type Clip = { file: string; name: string; title: string; text: string };

export const CLIPS: Clip[] = [
  { file: "opening", name: "Precharge opening", title: "Precharge\nopening", text: "The homepage counts up like the real battery before the car goes live." },
  { file: "car", name: "3D car", title: "Walk around\nthe car", text: "Scroll to circle Ashwath, lift off the bodywork and look inside." },
  { file: "chain", name: "Real chain", title: "A chain\nthat fits", text: "86 links run over 15 and 75 teeth, at the car's real 5 : 1." },
  { file: "battery", name: "Battery opens", title: "Open the\nbattery", text: "320 cells in four modules. Scroll to take the pack apart." },
  { file: "drawings", name: "CAD drawings", title: "Drawings\ncome alive", text: "The frame, drivetrain and battery draw themselves from the team's CAD. Then two of them come apart." },
  { file: "names", name: "Giant names", title: "Names as\nbig as cars", text: "Pick an old car. The card turns and its name runs behind it." },
  { file: "crew", name: "Crew orbit", title: "Meet the\nwhole crew", text: "Pick a department around the car to see what it builds." },
  { file: "phone", name: "Smooth on phones", title: "Smooth\non phones", text: "The site checks the frame rate and adjusts itself to the device." },
];