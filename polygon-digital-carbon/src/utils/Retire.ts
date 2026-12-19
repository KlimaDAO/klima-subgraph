import { Address, BigInt, Bytes } from '@graphprotocol/graph-ts'
import { Account, Retire } from '../../generated/schema'
import { updateProvenanceForRetirement } from './Provenance'
import { ZERO_BI } from '../../../lib/utils/Decimals'
import { convertToAmountTonnes } from '../../utils/helpers'

export function saveRetire(
  id: Bytes,
  credit: Bytes,
  creditAddress: Bytes,
  pool: Address,
  source: string,
  amount: BigInt,
  beneficiary: Address,
  beneficiaryName: string,
  retiringAddress: Address,
  retiringName: string,
  timestamp: BigInt,
  hash: Bytes,
  bridgeID: string | null = null,
  message: string = ''
): void {

  let retire = new Retire(id)
  retire.credit = credit
  retire.pool = pool
  retire.source = source
  retire.amount = amount
  retire.amountTonnes = convertToAmountTonnes(creditAddress, amount)
  retire.beneficiaryAddress = beneficiary
  retire.beneficiaryName = beneficiaryName
  retire.beneficiaryLocation = ''
  retire.consumptionCountryCode = ''
  retire.consumptionPeriodStart = ZERO_BI
  retire.consumptionPeriodEnd = ZERO_BI
  retire.retirementMessage = message
  retire.retiringAddress = retiringAddress
  retire.retiringName = retiringName
  retire.timestamp = timestamp
  retire.hash = hash
  retire.provenance = updateProvenanceForRetirement(credit)
  if (bridgeID !== null) retire.bridgeID = bridgeID

  retire.save()
}

export function loadRetire(id: Bytes): Retire {
  return Retire.load(id) as Retire
}

/**
 * Load the most recent Retire saved for `sender`, but only if it was created in transaction `hash`.
 * Returns null when the sender has no retirements, or when their latest one belongs to another transaction.
 */
export function loadLatestRetireInTransaction(sender: Account, hash: Bytes): Retire | null {
  if (sender.totalRetirements == 0) return null

  let retire = Retire.load(sender.id.concatI32(sender.totalRetirements - 1))
  if (retire == null || retire.hash.notEqual(hash)) return null

  return retire
}
