import { HttpTypes } from "@medusajs/types"

import AddAddress from "../address-card/add-address"
import EditAddress from "../address-card/edit-address-modal"

const AddressBook = ({ customer }: { customer: HttpTypes.StoreCustomer }) => (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
    <AddAddress />
    {customer.addresses.map((address) => (
      <EditAddress address={address} key={address.id} />
    ))}
  </div>
)

export default AddressBook
