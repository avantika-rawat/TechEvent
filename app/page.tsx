
import ExploreBtn from "./components/ExploreBtn"
import EventCard from "./components/EventCard"
import { time } from "console"


const events = [
  {image:"/images/event1.png", title:"Tech Conference 2024",slug : "tech-conference-2024",location:"New York",Date:"2024-09-15",time:"10:00 AM"},
  {image:"/images/event2.png", title:"AI & ML Summit",slug : "ai-ml-summit",location:"San Francisco",Date:"2024-10-20",time:"9:00 AM"},

]
const page = () => {
  return (
    <section>
      <h1 className="text-center">Empowering developers worldwide through collaboration, creativity, and cutting-edge innovation.</h1>
    <p className="text-center mt-5">Build. Innovate. Collaborate.</p>
    <ExploreBtn/>


    <div className="mt-20 space-y-7">
      <h3>Featured Events</h3>
      <ul className="events ">
        {events.map((event)=>(
          <li key={event.title}>
            <EventCard {...event}/>
          </li>
        ))}
      </ul>
    </div>
    </section>
  )
}

export default page
