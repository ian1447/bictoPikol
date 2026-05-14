"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const schedules = [
    {
    date: "Sunday, May 17",
    time: "8pm–11pm (3hrs)",
    venue: "PIKOLAI - Ubujan Coastal Road, Tagbilaran City, Bohol",
    courts: "1 & 2 (2courts)",
    rate: "₱350/hr",
    total: "₱2,100",
    status: "Upcoming",
  },
    {
    date: "Saturday, May16",
    time: "8pm–11pm (3hrs)",
    venue: "PICKLE LABB - Calceta Cogon, Tagbilaran City, Bohol",
    courts: "Leux & Zuco (2courts)",
    rate: "₱350/hr",
    total: "₱2,100",
    status: "Upcoming",
  },
  {
    date: "Sunday, May 10",
    time: "8:00 PM - 11:00 PM",
    venue: "QUIRNITA PICKLEPAD - Bingag, Dauis, Bohol",
    courts: "Court-1 & Court-2",
    rate: "₱350/hr",
    total: "₱2,125",
    status: "Finished",
  },
  {
    date: "Sunday, May 3",
    time: "8:00 PM - 11:00 PM",
    venue: "PICKLE DISTRICT - Sungculan, Dauis, Bohol",
    courts: "Court-1 & Court-2",
    rate: "₱350/hr",
    total: "₱2,125",
    status: "Finished",
  },
  {
    date: "Sunday, April 26",
    time: "8:00 PM - 11:00 PM",
    venue:
      "THE PICKLE PORT - JJ's Seafood Village, K of C Drive, Gallares St. Pob.2, Tagbilaran City",
    courts: "Court-1 & Court-2",
    rate: "₱350/hr",
    total: "₱2,205",
    status: "Finished",
  },
  {
    date: "Saturday, April 25",
    time: "7:00 PM - 11:00 PM (4hrs)",
    venue: "AKW PICKLERS - Bohol Bee Farm, Dao Dauis, Bohol",
    courts: "Court-1",
    rate: "₱350/hr",
    total: "₱1,415",
    status: "Finished",
  },
];

export default function SchedulePage() {
  const [showAll, setShowAll] = useState(false);

  const visibleSchedules = showAll ? schedules : schedules.slice(0, 2);

  return (
    <div className="flex flex-1 justify-center">
      <div className="w-full max-w-3xl space-y-4">
        <h1 className="text-center text-2xl font-bold">
          🗓 Upcoming Pickleball Game Schedule
        </h1>

        {visibleSchedules.map((item, i) => (
          <Card key={i}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                {item.date}

                <Badge
                  variant={
                    item.status === "Finished" ? "destructive" : "secondary"
                  }
                >
                  {item.status === "Finished" ? "Finished" : "Upcoming"}
                </Badge>
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-2 text-sm">
              <div>
                <strong>Time:</strong> {item.time}
              </div>
              <div>
                <strong>Venue:</strong> {item.venue}
              </div>
              <div>
                <strong>Courts:</strong> {item.courts}
              </div>
              <div>
                <strong>Rate:</strong> {item.rate}
              </div>
              <div>
                <strong>Total:</strong> {item.total}
              </div>

              <Separator className="my-2" />

              <div className="text-muted-foreground italic text-center">
                Please be reminded and guided accordingly. See you on the court!
                🏓
              </div>
            </CardContent>
          </Card>
        ))}

        {schedules.length > 2 && (
          <div className="flex justify-center">
            <Button variant="outline" onClick={() => setShowAll(!showAll)}>
              {showAll ? "Show Less" : "Show More"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
