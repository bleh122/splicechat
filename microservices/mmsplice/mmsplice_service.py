from mmsplice.vcf_dataloader import SplicingVCFDataloader
from mmsplice import MMSplice, predict_save, predict_all_table
from mmsplice.utils import max_varEff

from flask import Flask
from flask import Response
from flask import request
from flask_cors import CORS

import json
import gc
import shutil
import os

# required files
gtf = 'gencode.v49.basic.annotation.gtf'
vcf = 'variant_cell.vcf'
fasta = 'GRCh38.primary_assembly.genome.fa'
model = MMSplice()

app = Flask(__name__)
CORS(app, resources={r'/*': {'origins': '*'}})

@app.route('/')
def query():
    try:
        # generate VCF file given input variant
        tmp_vcf = 'tmp.vcf'
        shutil.copyfile(vcf, tmp_vcf)
        vcf_fp = open(tmp_vcf, 'a')
        variant =  request.args.get('variant').split('-')
        vcf_fp.write(f'{variant[0][3:]}\t{variant[1]}\t.\t{variant[2]}\t{variant[3]}\t117.57\tPASS\t.\n')
        vcf_fp.close()


        # call MMSplice model for predictions
        dl = SplicingVCFDataloader(gtf, fasta, tmp_vcf, tissue_specific=False)
        predictions = predict_all_table(model, dl, pathogenicity=True, splicing_efficiency=True)
        res = predictions.to_json(orient='records')

        # clean up MMSplice dataloader to reduce memory overusage
        del dl
        del predictions
        os.remove(tmp_vcf)
        gc.collect()

        return Response(res, status=200)
    except Exception as e:
        return Response(f'{e}', status=500)

if __name__ == '__main__':
    app.run(host='0.0.0.0', debug=True)
