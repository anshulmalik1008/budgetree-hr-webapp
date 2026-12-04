'use client';
import { PageHeader } from '@/components/shell';
import { GeofenceManager } from '@/components/engage/geofence';

export default function MgmtGeofence() {
  return (<div><PageHeader title="Geofence" sub="Set the HR team's punch location, decide what HR may change, and override any office site." /><GeofenceManager scope="mgmt" /></div>);
}
