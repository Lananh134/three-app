import Earth from "@/component/earth";
import { Person } from "@/component/person";
import { Bird } from "@/component/bird";
import { Basic } from "@/component/basic";
import { BirdGLB } from "@/component/glb";

export default function Home() {
  return (
    <div className="relative min-h-screen bg-black">
      {/* <Earth /> */}
      {/* <Person /> */}
      {/* <Bird /> */}
      {/* <Basic /> */}
      <BirdGLB />
    </div>
  );
}
