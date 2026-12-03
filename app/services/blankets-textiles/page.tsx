import ServiceLandingPage, {
  getServiceMetadata,
} from "@/components/ServiceLandingPage";
import { servicePages } from "@/content/services";

function getService() {
  const service = servicePages.find((item) => item.slug === "blankets-textiles");
  if (!service) throw new Error("Missing blankets and textiles service content.");
  return service;
}

const service = getService();

export const metadata = getServiceMetadata(service);

export default function Page() {
  return <ServiceLandingPage service={service} />;
}
