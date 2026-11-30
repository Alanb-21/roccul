import { Award, FileText, ShieldCheck } from 'lucide-react'
import { PageHeader, SectionTitle, StatCard } from '@/components/app/bits'
import { Badge } from '@/components/ui/badge'
import { accreditations, insurances } from '@/data/company'
import { dateIn, relDay } from '@/data/demo'
import { List, Row } from './Safety'

export function Company() {
  return (
    <>
      <PageHeader title="Company compliance" lede="Roccul's own certificates and cover: the NSAI ISO certifications, insurances and tax clearance that clients and tenders ask for. Held in SharePoint, ready to send." />
      <div className="grid gap-3 sm:gap-4 md:grid-cols-3">
        <StatCard icon={Award} label="ISO certifications" value="3" detail="ISO 9001, ISO 14001 and ISO 45001, certified by NSAI" />
        <StatCard icon={ShieldCheck} tone="warn" label="Next NSAI audit" value={relDay(accreditations[0].nextIn)} detail={`Surveillance audit on ${dateIn(accreditations[0].nextIn, true)}`} />
        <StatCard icon={FileText} label="Next insurance renewal" value={relDay(Math.min(...insurances.map((i) => i.nextIn)))} detail="Employers, public liability and contractors all risks" />
      </div>
      <section className="mt-9">
        <SectionTitle>Certification</SectionTitle>
        <List>
          {accreditations.map((a) => (
            <Row key={a.id} icon={Award} tone="ok" title={a.name} meta={`${a.detail}. ${a.holder}.`} right={<Badge variant={a.nextIn <= 60 ? 'warn' : 'neutral'}>{`${a.nextLabel} ${dateIn(a.nextIn)}`}</Badge>} />
          ))}
        </List>
      </section>
      <section className="mt-9">
        <SectionTitle>Insurance and tax</SectionTitle>
        <List>
          {insurances.map((x) => (
            <Row key={x.id} icon={FileText} tone={x.nextIn <= 90 ? 'warn' : 'primary'} title={x.name} meta={x.detail} right={<Badge variant={x.nextIn <= 90 ? 'warn' : 'neutral'}>{`${x.nextLabel} ${dateIn(x.nextIn)}`}</Badge>} />
          ))}
        </List>
      </section>
    </>
  )
}
