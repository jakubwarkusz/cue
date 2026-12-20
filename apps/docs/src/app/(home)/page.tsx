import { Hero } from "@wrksz/docs/home";
import { site } from "../../site";
import { HomeFeatures } from "./features";
import { HeroKeys } from "./hero-keys";

export default function HomePage() {
	return (
		<>
			<Hero site={site} art={<HeroKeys />} />
			<HomeFeatures />
		</>
	);
}
