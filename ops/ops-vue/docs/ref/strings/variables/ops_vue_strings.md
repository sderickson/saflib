[**@saflib/ops-vue**](../../index.md)

---

# Variable: ops\_vue\_strings

> `const` **ops\_vue\_strings**: `object`

All of ops-vue's copy, for translation: SPAs that use these pages spread
`ops_vue_strings` into their own strings (so the keys match), and the
pages look strings up through `useReverseT` from `#i18n.ts`.

## Type Declaration

### build\_chip

> **build\_chip**: `object`

#### build\_chip.deploymentShort

> **deploymentShort**: `Record`\<`string`, `string`\>

#### build\_chip.rootLabel

> **rootLabel**: `string`

#### build\_chip.saflibLabel

> **saflibLabel**: `string`

#### build\_chip.tooltip

> **tooltip**: `string`

#### build\_chip.unknownDeployment

> **unknownDeployment**: `string`

### health\_pill

> **health\_pill**: `object`

#### health\_pill.allClear

> **allClear**: `string`

#### health\_pill.needsAttention\_many

> **needsAttention\_many**: `string`

#### health\_pill.needsAttention\_one

> **needsAttention\_one**: `string`

### ops\_alerts

> **ops\_alerts**: `object`

#### ops\_alerts.ack

> **ack**: `string`

#### ops\_alerts.acked

> **acked**: `string`

#### ops\_alerts.documentTitle

> **documentTitle**: `string`

#### ops\_alerts.empty

> **empty**: `string`

#### ops\_alerts.ended

> **ended**: `string`

#### ops\_alerts.resolve

> **resolve**: `string`

#### ops\_alerts.resolveConfirm

> **resolveConfirm**: `string`

#### ops\_alerts.resolved

> **resolved**: `string`

#### ops\_alerts.resolvedBy

> **resolvedBy**: `string`

#### ops\_alerts.started

> **started**: `string`

#### ops\_alerts.tabFiring

> **tabFiring**: `string`

#### ops\_alerts.tabRecent

> **tabRecent**: `string`

#### ops\_alerts.title

> **title**: `string`

### ops\_analytics

> **ops\_analytics**: `object`

#### ops\_analytics.empty\_result

> **empty\_result**: `string`

#### ops\_analytics.event\_col

> **event\_col**: `string`

#### ops\_analytics.explore\_title

> **explore\_title**: `string`

#### ops\_analytics.no\_events

> **no\_events**: `string`

#### ops\_analytics.range

> **range**: `string`

#### ops\_analytics.rows\_many

> **rows\_many**: `string`

#### ops\_analytics.rows\_one

> **rows\_one**: `string`

#### ops\_analytics.rows\_truncated

> **rows\_truncated**: `string`

#### ops\_analytics.run

> **run**: `string`

#### ops\_analytics.run\_hint

> **run\_hint**: `string`

#### ops\_analytics.saved

> **saved**: `string`

#### ops\_analytics.schema\_help

> **schema\_help**: `string`

#### ops\_analytics.sql\_label

> **sql\_label**: `string`

#### ops\_analytics.total\_col

> **total\_col**: `string`

#### ops\_analytics.trend\_col

> **trend\_col**: `string`

#### ops\_analytics.trends\_off

> **trends\_off**: `string`

#### ops\_analytics.trends\_title

> **trends\_title**: `string`

### ops\_backups

> **ops\_backups**: `object`

#### ops\_backups.ack

> **ack**: `string`

#### ops\_backups.ack\_hint

> **ack\_hint**: `string`

#### ops\_backups.ack\_note

> **ack\_note**: `string`

#### ops\_backups.acked

> **acked**: `string`

#### ops\_backups.acked\_by\_admin

> **acked\_by\_admin**: `string`

#### ops\_backups.acked\_by\_token

> **acked\_by\_token**: `string`

#### ops\_backups.back\_up\_now

> **back\_up\_now**: `string`

#### ops\_backups.change\_since

> **change\_since**: `string`

#### ops\_backups.close

> **close**: `string`

#### ops\_backups.cols

> **cols**: `object`

#### ops\_backups.cols.databases

> **databases**: `string`

#### ops\_backups.cols.kind

> **kind**: `string`

#### ops\_backups.cols.rows

> **rows**: `string`

#### ops\_backups.cols.size

> **size**: `string`

#### ops\_backups.cols.verified

> **verified**: `string`

#### ops\_backups.cols.when

> **when**: `string`

#### ops\_backups.copied

> **copied**: `string`

#### ops\_backups.dialog\_title

> **dialog\_title**: `string`

#### ops\_backups.hash

> **hash**: `string`

#### ops\_backups.legend

> **legend**: `object`

#### ops\_backups.legend.failed

> **failed**: `string`

#### ops\_backups.legend.none

> **none**: `string`

#### ops\_backups.legend.ok

> **ok**: `string`

#### ops\_backups.legend.suspicious

> **suspicious**: `string`

#### ops\_backups.migration

> **migration**: `string`

#### ops\_backups.no\_backups

> **no\_backups**: `string`

#### ops\_backups.no\_backups\_day

> **no\_backups\_day**: `string`

#### ops\_backups.not\_configured

> **not\_configured**: `string`

#### ops\_backups.not\_verified

> **not\_verified**: `string`

#### ops\_backups.page\_title

> **page\_title**: `string`

#### ops\_backups.retention

> **retention**: `string`

#### ops\_backups.rows

> **rows**: `string`

#### ops\_backups.run\_state\_hints

> **run\_state\_hints**: `Record`\<`string`, `string`\>

#### ops\_backups.run\_states

> **run\_states**: `Record`\<`string`, `string`\>

#### ops\_backups.show\_all

> **show\_all**: `string`

#### ops\_backups.showing\_day

> **showing\_day**: `string`

#### ops\_backups.size

> **size**: `string`

#### ops\_backups.statuses

> **statuses**: `Record`\<`string`, `string`\>

#### ops\_backups.table\_cols

> **table\_cols**: `object`

#### ops\_backups.table\_cols.range

> **range**: `string`

#### ops\_backups.table\_cols.rows

> **rows**: `string`

#### ops\_backups.table\_cols.table

> **table**: `string`

#### ops\_backups.table\_list

> **table\_list**: `string`

#### ops\_backups.tables

> **tables**: `string`

#### ops\_backups.tags

> **tags**: `Record`\<`string`, `string`\>

#### ops\_backups.verified\_match

> **verified\_match**: `string`

#### ops\_backups.verified\_mismatch

> **verified\_mismatch**: `string`

#### ops\_backups.weekdays

> **weekdays**: `object`

#### ops\_backups.weekdays.fri

> **fri**: `string`

#### ops\_backups.weekdays.mon

> **mon**: `string`

#### ops\_backups.weekdays.sat

> **sat**: `string`

#### ops\_backups.weekdays.sun

> **sun**: `string`

#### ops\_backups.weekdays.thu

> **thu**: `string`

#### ops\_backups.weekdays.tue

> **tue**: `string`

#### ops\_backups.weekdays.wed

> **wed**: `string`

### ops\_dependencies

> **ops\_dependencies**: `object`

#### ops\_dependencies.accepted

> **accepted**: `string`

#### ops\_dependencies.advisories

> **advisories**: `string`

#### ops\_dependencies.changelog

> **changelog**: `string`

#### ops\_dependencies.checked

> **checked**: `string`

#### ops\_dependencies.direct

> **direct**: `string`

#### ops\_dependencies.documentTitle

> **documentTitle**: `string`

#### ops\_dependencies.eol

> **eol**: `string`

#### ops\_dependencies.eolSoon

> **eolSoon**: `string`

#### ops\_dependencies.eolUnknown

> **eolUnknown**: `string`

#### ops\_dependencies.errors

> **errors**: `string`

#### ops\_dependencies.fixedIn

> **fixedIn**: `string`

#### ops\_dependencies.latestInCycle

> **latestInCycle**: `string`

#### ops\_dependencies.noAdvisories

> **noAdvisories**: `string`

#### ops\_dependencies.noFix

> **noFix**: `string`

#### ops\_dependencies.none

> **none**: `string`

#### ops\_dependencies.noNotes

> **noNotes**: `string`

#### ops\_dependencies.noOutdated

> **noOutdated**: `string`

#### ops\_dependencies.osHint

> **osHint**: `string`

#### ops\_dependencies.outdated

> **outdated**: `string`

#### ops\_dependencies.packages

> **packages**: `string`

#### ops\_dependencies.renovateDue

> **renovateDue**: `string`

#### ops\_dependencies.runtime

> **runtime**: `string`

#### ops\_dependencies.scopeHost

> **scopeHost**: `string`

#### ops\_dependencies.scopeImage

> **scopeImage**: `string`

#### ops\_dependencies.stale

> **stale**: `string`

#### ops\_dependencies.title

> **title**: `string`

#### ops\_dependencies.transitive

> **transitive**: `string`

#### ops\_dependencies.until

> **until**: `string`

### ops\_diagnostics

> **ops\_diagnostics**: `object`

#### ops\_diagnostics.app\_changes

> **app\_changes**: `string`

#### ops\_diagnostics.build

> **build**: `string`

#### ops\_diagnostics.build\_rows

> **build\_rows**: `object`

#### ops\_diagnostics.build\_rows.env

> **env**: `string`

#### ops\_diagnostics.build\_rows.root

> **root**: `string`

#### ops\_diagnostics.build\_rows.saflib

> **saflib**: `string`

#### ops\_diagnostics.build\_rows.started

> **started**: `string`

#### ops\_diagnostics.clear

> **clear**: `string`

#### ops\_diagnostics.cleared\_many

> **cleared\_many**: `string`

#### ops\_diagnostics.cleared\_one

> **cleared\_one**: `string`

#### ops\_diagnostics.columns

> **columns**: `object`

#### ops\_diagnostics.columns.check

> **check**: `string`

#### ops\_diagnostics.columns.dest

> **dest**: `string`

#### ops\_diagnostics.columns.result

> **result**: `string`

#### ops\_diagnostics.columns.side

> **side**: `string`

#### ops\_diagnostics.columns.what

> **what**: `string`

#### ops\_diagnostics.deploy\_cols

> **deploy\_cols**: `object`

#### ops\_diagnostics.deploy\_cols.changes

> **changes**: `string`

#### ops\_diagnostics.deploy\_cols.commit

> **commit**: `string`

#### ops\_diagnostics.deploy\_cols.service

> **service**: `string`

#### ops\_diagnostics.deploy\_cols.when

> **when**: `string`

#### ops\_diagnostics.deploys\_title

> **deploys\_title**: `string`

#### ops\_diagnostics.documentTitle

> **documentTitle**: `string`

#### ops\_diagnostics.health\_cols

> **health\_cols**: `object`

#### ops\_diagnostics.health\_cols.check

> **check**: `string`

#### ops\_diagnostics.health\_cols.reading

> **reading**: `string`

#### ops\_diagnostics.health\_page\_title

> **health\_page\_title**: `string`

#### ops\_diagnostics.health\_recheck

> **health\_recheck**: `string`

#### ops\_diagnostics.health\_title

> **health\_title**: `string`

#### ops\_diagnostics.landed

> **landed**: `string`

#### ops\_diagnostics.landed\_in

> **landed\_in**: `string`

#### ops\_diagnostics.landed\_now

> **landed\_now**: `string`

#### ops\_diagnostics.last\_run

> **last\_run**: `string`

#### ops\_diagnostics.metric\_cols

> **metric\_cols**: `object`

#### ops\_diagnostics.metric\_cols.distribution

> **distribution**: `string`

#### ops\_diagnostics.metric\_cols.metric

> **metric**: `string`

#### ops\_diagnostics.metric\_cols.summary

> **summary**: `string`

#### ops\_diagnostics.metrics\_filter

> **metrics\_filter**: `string`

#### ops\_diagnostics.metrics\_sub

> **metrics\_sub**: `string`

#### ops\_diagnostics.metrics\_title

> **metrics\_title**: `string`

#### ops\_diagnostics.missing

> **missing**: `string`

#### ops\_diagnostics.no\_deploys

> **no\_deploys**: `string`

#### ops\_diagnostics.no\_run

> **no\_run**: `string`

#### ops\_diagnostics.process\_metrics\_title

> **process\_metrics\_title**: `string`

#### ops\_diagnostics.result

> **result**: `Record`\<`string`, `string`\>

#### ops\_diagnostics.run\_all

> **run\_all**: `string`

#### ops\_diagnostics.run\_one

> **run\_one**: `string`

#### ops\_diagnostics.saflib\_changes

> **saflib\_changes**: `string`

#### ops\_diagnostics.series

> **series**: `string`

#### ops\_diagnostics.side

> **side**: `Record`\<`string`, `string`\>

#### ops\_diagnostics.skipped

> **skipped**: `string`

#### ops\_diagnostics.tag

> **tag**: `string`

#### ops\_diagnostics.title

> **title**: `string`

#### ops\_diagnostics.view\_in

> **view\_in**: `Record`\<`string`, `string`\>

#### ops\_diagnostics.view\_raw

> **view\_raw**: `string`

#### ops\_diagnostics.view\_table

> **view\_table**: `string`

#### ops\_diagnostics.waiting

> **waiting**: `string`

### ops\_issues

> **ops\_issues**: `object`

#### ops\_issues.clear

> **clear**: `string`

#### ops\_issues.cols

> **cols**: `object`

#### ops\_issues.cols.events

> **events**: `string`

#### ops\_issues.cols.issue

> **issue**: `string`

#### ops\_issues.cols.lastSeen

> **lastSeen**: `string`

#### ops\_issues.documentTitle

> **documentTitle**: `string`

#### ops\_issues.empty

> **empty**: `string`

#### ops\_issues.firstSeen

> **firstSeen**: `string`

#### ops\_issues.ignoreForever

> **ignoreForever**: `string`

#### ops\_issues.ignoreWeek

> **ignoreWeek**: `string`

#### ops\_issues.lastSeen

> **lastSeen**: `string`

#### ops\_issues.newer

> **newer**: `string`

#### ops\_issues.noOccurrences

> **noOccurrences**: `string`

#### ops\_issues.noteLabel

> **noteLabel**: `string`

#### ops\_issues.occurrenceOf

> **occurrenceOf**: `string`

#### ops\_issues.occurrences

> **occurrences**: `string`

#### ops\_issues.older

> **older**: `string`

#### ops\_issues.reopen

> **reopen**: `string`

#### ops\_issues.request

> **request**: `string`

#### ops\_issues.resolve

> **resolve**: `string`

#### ops\_issues.seen

> **seen**: `string`

#### ops\_issues.select

> **select**: `string`

#### ops\_issues.selectAll

> **selectAll**: `string`

#### ops\_issues.selected

> **selected**: `string`

#### ops\_issues.selectHint

> **selectHint**: `string`

#### ops\_issues.status

> **status**: `string`

#### ops\_issues.tabActive

> **tabActive**: `string`

#### ops\_issues.tabIgnored

> **tabIgnored**: `string`

#### ops\_issues.tabResolved

> **tabResolved**: `string`

#### ops\_issues.times

> **times**: `string`

#### ops\_issues.title

> **title**: `string`

#### ops\_issues.version

> **version**: `string`

#### ops\_issues.where

> **where**: `string`

### ops\_logs

> **ops\_logs**: `object`

#### ops\_logs.anyLevel

> **anyLevel**: `string`

#### ops\_logs.by\_request

> **by\_request**: `string`

#### ops\_logs.chrono\_hint

> **chrono\_hint**: `string`

#### ops\_logs.chronological

> **chronological**: `string`

#### ops\_logs.columns

> **columns**: `object`

#### ops\_logs.columns.duration

> **duration**: `string`

#### ops\_logs.columns.group

> **group**: `string`

#### ops\_logs.columns.id

> **id**: `string`

#### ops\_logs.columns.level

> **level**: `string`

#### ops\_logs.columns.message

> **message**: `string`

#### ops\_logs.columns.operation

> **operation**: `string`

#### ops\_logs.columns.status

> **status**: `string`

#### ops\_logs.columns.time

> **time**: `string`

#### ops\_logs.columns.who

> **who**: `string`

#### ops\_logs.documentTitle

> **documentTitle**: `string`

#### ops\_logs.empty

> **empty**: `string`

#### ops\_logs.errorsOnly

> **errorsOnly**: `string`

#### ops\_logs.idLabel

> **idLabel**: `string`

#### ops\_logs.levelLabel

> **levelLabel**: `string`

#### ops\_logs.live

> **live**: `string`

#### ops\_logs.live\_off

> **live\_off**: `string`

#### ops\_logs.live\_on

> **live\_on**: `string`

#### ops\_logs.loadMore

> **loadMore**: `string`

#### ops\_logs.redacted

> **redacted**: `string`

#### ops\_logs.refresh

> **refresh**: `string`

#### ops\_logs.searchLabel

> **searchLabel**: `string`

#### ops\_logs.title

> **title**: `string`

#### ops\_logs.userLabel

> **userLabel**: `string`

#### ops\_logs.view\_label

> **view\_label**: `string`

#### ops\_logs.warnUp

> **warnUp**: `string`

### ops\_metrics

> **ops\_metrics**: `object`

#### ops\_metrics.current

> **current**: `string`

#### ops\_metrics.documentTitle

> **documentTitle**: `string`

#### ops\_metrics.graph\_off

> **graph\_off**: `string`

#### ops\_metrics.noSeries

> **noSeries**: `string`

#### ops\_metrics.off

> **off**: `string`

#### ops\_metrics.presets

> **presets**: `string`

#### ops\_metrics.queryLabel

> **queryLabel**: `string`

#### ops\_metrics.range

> **range**: `string`

#### ops\_metrics.run

> **run**: `string`

#### ops\_metrics.series

> **series**: `string`

#### ops\_metrics.title

> **title**: `string`

#### ops\_metrics.value

> **value**: `string`

#### ops\_metrics.values\_off

> **values\_off**: `string`

### ops\_overview

> **ops\_overview**: `object`

#### ops\_overview.builds

> **builds**: `string`

#### ops\_overview.checked

> **checked**: `string`

#### ops\_overview.customers

> **customers**: `string`

#### ops\_overview.last\_24h

> **last\_24h**: `string`

#### ops\_overview.memory

> **memory**: `string`

#### ops\_overview.open\_metrics

> **open\_metrics**: `string`

#### ops\_overview.p95

> **p95**: `string`

#### ops\_overview.p95\_note

> **p95\_note**: `string`

#### ops\_overview.refresh

> **refresh**: `string`

#### ops\_overview.requests

> **requests**: `string`

#### ops\_overview.right\_now

> **right\_now**: `string`

#### ops\_overview.self\_test

> **self\_test**: `string`

#### ops\_overview.since\_start

> **since\_start**: `string`

#### ops\_overview.since\_start\_note

> **since\_start\_note**: `string`

#### ops\_overview.system

> **system**: `string`

#### ops\_overview.title

> **title**: `string`

#### ops\_overview.traffic

> **traffic**: `string`

### ops\_security\_scans

> **ops\_security\_scans**: `object`

#### ops\_security\_scans.acked\_by\_admin

> **acked\_by\_admin**: `string`

#### ops\_security\_scans.acked\_by\_token

> **acked\_by\_token**: `string`

#### ops\_security\_scans.ackedUntil

> **ackedUntil**: `string`

#### ops\_security\_scans.ackFor

> **ackFor**: `string`

#### ops\_security\_scans.ackIntro

> **ackIntro**: `string`

#### ops\_security\_scans.ackNote

> **ackNote**: `string`

#### ops\_security\_scans.acknowledge

> **acknowledge**: `string`

#### ops\_security\_scans.acknowledgedCount

> **acknowledgedCount**: `string`

#### ops\_security\_scans.cancel

> **cancel**: `string`

#### ops\_security\_scans.commit

> **commit**: `string`

#### ops\_security\_scans.counts

> **counts**: `string`

#### ops\_security\_scans.days

> **days**: `string`

#### ops\_security\_scans.digest

> **digest**: `string`

#### ops\_security\_scans.documentTitle

> **documentTitle**: `string`

#### ops\_security\_scans.fail

> **fail**: `string`

#### ops\_security\_scans.findings

> **findings**: `string`

#### ops\_security\_scans.fixable

> **fixable**: `string`

#### ops\_security\_scans.history

> **history**: `string`

#### ops\_security\_scans.image

> **image**: `string`

#### ops\_security\_scans.intro

> **intro**: `string`

#### ops\_security\_scans.loadingHistory

> **loadingHistory**: `string`

#### ops\_security\_scans.noFindings

> **noFindings**: `string`

#### ops\_security\_scans.none

> **none**: `string`

#### ops\_security\_scans.pass

> **pass**: `string`

#### ops\_security\_scans.ran

> **ran**: `string`

#### ops\_security\_scans.remove

> **remove**: `string`

#### ops\_security\_scans.removeConfirm

> **removeConfirm**: `string`

#### ops\_security\_scans.removeScan

> **removeScan**: `string`

#### ops\_security\_scans.report

> **report**: `string`

#### ops\_security\_scans.reported

> **reported**: `string`

#### ops\_security\_scans.scan

> **scan**: `string`

#### ops\_security\_scans.selectAll

> **selectAll**: `string`

#### ops\_security\_scans.shown

> **shown**: `string`

#### ops\_security\_scans.stale

> **stale**: `string`

#### ops\_security\_scans.status

> **status**: `string`

#### ops\_security\_scans.title

> **title**: `string`

#### ops\_security\_scans.warn

> **warn**: `string`

#### ops\_security\_scans.withdraw

> **withdraw**: `string`

### ops\_tokens

> **ops\_tokens**: `object`

#### ops\_tokens.active

> **active**: `string`

#### ops\_tokens.cancel

> **cancel**: `string`

#### ops\_tokens.create

> **create**: `string`

#### ops\_tokens.createTitle

> **createTitle**: `string`

#### ops\_tokens.documentTitle

> **documentTitle**: `string`

#### ops\_tokens.done

> **done**: `string`

#### ops\_tokens.empty

> **empty**: `string`

#### ops\_tokens.exchanged

> **exchanged**: `string`

#### ops\_tokens.exchangedHint

> **exchangedHint**: `string`

#### ops\_tokens.expired

> **expired**: `string`

#### ops\_tokens.expiresLabel

> **expiresLabel**: `string`

#### ops\_tokens.filterActive

> **filterActive**: `string`

#### ops\_tokens.filterAll

> **filterAll**: `string`

#### ops\_tokens.lifetimeHint

> **lifetimeHint**: `string`

#### ops\_tokens.nameHint

> **nameHint**: `string`

#### ops\_tokens.nameLabel

> **nameLabel**: `string`

#### ops\_tokens.never

> **never**: `string`

#### ops\_tokens.noActive

> **noActive**: `string`

#### ops\_tokens.noExpiry

> **noExpiry**: `string`

#### ops\_tokens.revoke

> **revoke**: `string`

#### ops\_tokens.revokeConfirm

> **revokeConfirm**: `string`

#### ops\_tokens.revoked

> **revoked**: `string`

#### ops\_tokens.scopesLabel

> **scopesLabel**: `string`

#### ops\_tokens.secretTitle

> **secretTitle**: `string`

#### ops\_tokens.secretWarning

> **secretWarning**: `string`

#### ops\_tokens.submit

> **submit**: `string`

#### ops\_tokens.title

> **title**: `string`

### traffic\_chip

> **traffic\_chip**: `object`

#### traffic\_chip.perMinute

> **perMinute**: `string`

#### traffic\_chip.perMinuteTooltip

> **perMinuteTooltip**: `string`

#### traffic\_chip.sinceStart

> **sinceStart**: `string`

#### traffic\_chip.sinceStartTooltip

> **sinceStartTooltip**: `string`
