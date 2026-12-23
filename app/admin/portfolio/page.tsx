import { requireOwner } from "../../database";
import { projects } from "../../project-data";
import Manager from "./manager";
export default async function PortfolioAdmin() {
  const db = await requireOwner();
  return (
    <div className="wrap section admin">
      <h1>Portfolio</h1>
      <Manager {...await projects(db)} />
    </div>
  );
}
