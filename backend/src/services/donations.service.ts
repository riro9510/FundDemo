import Donations from '../models/donations.model.js';
import { IDonation } from '../models/donations.interface.js';
import { encrypt } from '../utils/crypto.js';

type IDonationCreate = Omit<IDonation, 'id' | 'createdAt' | 'updatedAt'>;

const create = async (data: IDonationCreate) => {
  try{
    const register = await Donations.create({
    ...data,
    donorEmail: encrypt(data.donorEmail),
    donorName: encrypt(data.donorName),
    amount: encrypt(Number(data.amount).toFixed(2)),
    paymentMethod: encrypt(data.paymentMethod),
  });
  return register;
  }
  catch (error:any) {
    console.error('Error creating donation:', error);
    throw new Error('Failed to create donation: ' + error.toString());
  }
};

const getAll = async () => {
  try{
     const donations = await Donations.findAll();
    console.log('Donations fetched:', donations.length);
    return donations;
  }
  catch (error:any) {
    console.error('Error fetching donations:', error);
    throw new Error('Failed to fetch donations: ' + error.toString());
  }
};
const deleteOne = async (id: number) => {
  try {
    const deletedCount = await Donations.destroy({
      where: { id }
    });

    if (deletedCount === 0) {
      return null;
    }

    console.log(`Donation with id ${id} deleted`);
    return { success: true, message: `Donation ${id} deleted` };
  } catch (error: any) {
    console.error('Error deleting donation:', error);
    throw new Error('Failed to delete donation: ' + error.toString());
  }
};

export default {
  create,
  getAll,
  deleteOne,
};
